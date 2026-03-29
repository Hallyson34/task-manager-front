/**
 * Importação Shopcar no browser (`/admin/script`).
 * Em produção fica desligada; use `NEXT_PUBLIC_ENABLE_SHOPCAR_IMPORT=true` no .env
 * para habilitar (ex.: emergência local com `next start`).
 */
export function shopcarImportAllowed(): boolean {
  if (process.env.NODE_ENV !== "production") return true;
  return process.env.NEXT_PUBLIC_ENABLE_SHOPCAR_IMPORT === "true";
}
