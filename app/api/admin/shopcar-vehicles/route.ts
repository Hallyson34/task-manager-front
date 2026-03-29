import { readFile } from "fs/promises";
import { join } from "path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/require-admin";
import { shopcarImportAllowed } from "@/lib/admin/shopcar-import-flags";

/**
 * GET — retorna o conteúdo de `sema-veiculos-shopcar/vehicles.json` (somente admin).
 */
export async function GET() {
  if (!shopcarImportAllowed()) {
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  }
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const path = join(process.cwd(), "sema-veiculos-shopcar", "vehicles.json");
    const raw = await readFile(path, "utf-8");
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) {
      return NextResponse.json(
        { error: "vehicles.json inválido" },
        { status: 500 },
      );
    }
    return NextResponse.json(data);
  } catch (e) {
    console.error("shopcar-vehicles:", e);
    return NextResponse.json(
      { error: "Não foi possível ler vehicles.json" },
      { status: 500 },
    );
  }
}
