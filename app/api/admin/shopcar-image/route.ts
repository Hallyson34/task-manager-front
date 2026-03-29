import { readFile } from "fs/promises";
import { join } from "path";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/require-admin";
import { shopcarImportAllowed } from "@/lib/admin/shopcar-import-flags";

const IMAGES_DIRS = ["images", "imagens"] as const;

function contentTypeForPath(p: string): string {
  const ext = p.split(".").pop()?.toLowerCase();
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  if (ext === "gif") return "image/gif";
  return "application/octet-stream";
}

/** `rel` ex.: `1444174/0.jpg` — sem `..` */
function safeResolveUnderBase(base: string, rel: string): string | null {
  const n = rel.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!n || n.includes("..")) return null;
  if (!/^[a-zA-Z0-9_/.\-]+$/.test(n)) return null;
  const segments = n.split("/").filter(Boolean);
  const full = join(base, ...segments);
  const normBase = join(base);
  if (!full.startsWith(normBase)) return null;
  return full;
}

/**
 * GET ?path=1444174/0.jpg — arquivo em `sema-veiculos-shopcar/images|imagens/...`
 */
export async function GET(request: NextRequest) {
  if (!shopcarImportAllowed()) {
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  }
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const rel = request.nextUrl.searchParams.get("path") ?? "";
  const shopRoot = join(process.cwd(), "sema-veiculos-shopcar");

  for (const dir of IMAGES_DIRS) {
    const base = join(shopRoot, dir);
    const resolved = safeResolveUnderBase(base, rel);
    if (!resolved) continue;
    try {
      const buffer = await readFile(resolved);
      return new NextResponse(buffer, {
        headers: {
          "Content-Type": contentTypeForPath(rel),
          "Cache-Control": "private, max-age=300",
        },
      });
    } catch {
      // tenta outro diretório base
    }
  }

  return NextResponse.json({ error: "Arquivo não encontrado" }, { status: 404 });
}
