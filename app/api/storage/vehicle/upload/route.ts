import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createClientServer } from "@/lib/supabase/server";

const STORAGE_BUCKET = "vehicles";

export async function POST(request: NextRequest) {
  try {
    const supabaseSession = await createClientServer();
    const {
      data: { user },
    } = await supabaseSession.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const formData = await request.formData();
    const vehicleType = formData.get("vehicleType");
    const vehicleId = formData.get("vehicleId");
    const index = formData.get("index");
    const full = formData.get("full");
    const thumb = formData.get("thumb");

    if (
      (vehicleType !== "cars" && vehicleType !== "motorcycles") ||
      typeof vehicleId !== "string" ||
      typeof index !== "string" ||
      !(full instanceof File) ||
      !(thumb instanceof File)
    ) {
      return NextResponse.json({ error: "Payload inválido" }, { status: 400 });
    }

    const idx = Number(index);
    if (!Number.isFinite(idx) || idx < 0) {
      return NextResponse.json({ error: "Índice inválido" }, { status: 400 });
    }

    const fullExt = full.name.includes(".")
      ? full.name.split(".").pop()?.toLowerCase() || "bin"
      : "bin";
    const thumbExt = thumb.name.includes(".")
      ? thumb.name.split(".").pop()?.toLowerCase() || "bin"
      : "bin";

    const fullPath = `${vehicleType}/${vehicleId}/${idx}.${fullExt}`;
    const thumbPath = `${vehicleType}/${vehicleId}/thumb_${idx}.${thumbExt}`;

    // Storage com RLS: upload pelo usuário autenticado costuma falhar nas policies.
    // Obrigatório usar service role no servidor (nunca expor no client).
    const adminKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_SERVICE_KEY ||
      process.env.SUPABASE_SERVICE_ROLE;
    if (!adminKey) {
      return NextResponse.json(
        {
          error:
            "Upload indisponível: defina SUPABASE_SERVICE_ROLE_KEY no .env do servidor (upload ignora RLS do Storage).",
        },
        { status: 503 },
      );
    }
    const storageClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      adminKey,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );

    const [fullResult, thumbResult] = await Promise.all([
      storageClient.storage.from(STORAGE_BUCKET).upload(fullPath, full, {
        contentType: full.type || "application/octet-stream",
        cacheControl: "31536000",
        upsert: true,
      }),
      storageClient.storage.from(STORAGE_BUCKET).upload(thumbPath, thumb, {
        contentType: thumb.type || "application/octet-stream",
        cacheControl: "31536000",
        upsert: true,
      }),
    ]);

    if (fullResult.error) {
      return NextResponse.json(
        { error: `Upload full[${idx}]: ${fullResult.error.message}` },
        { status: 400 },
      );
    }
    if (thumbResult.error) {
      return NextResponse.json(
        { error: `Upload thumb[${idx}]: ${thumbResult.error.message}` },
        { status: 400 },
      );
    }

    const storage = storageClient.storage.from(STORAGE_BUCKET);
    const fullUrl = storage.getPublicUrl(fullPath).data.publicUrl;
    const thumbUrl = storage.getPublicUrl(thumbPath).data.publicUrl;

    return NextResponse.json({
      fullUrl,
      thumbUrl,
      fullPath,
      thumbPath,
    });
  } catch (error) {
    console.error("Vehicle upload route error:", error);
    return NextResponse.json(
      { error: "Erro ao enviar imagens" },
      { status: 500 },
    );
  }
}

