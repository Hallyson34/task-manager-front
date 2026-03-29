import type { VehicleFeature } from "@/types/vehicle";
import { CAR_FORM_COLORS } from "@/lib/cars/car-form-colors";

/** Categorias aceitas no formulário de carro */
const FORM_CATEGORIES = new Set([
  "Sedã",
  "Hatch",
  "SUV",
  "Pickup",
  "Van",
  "Conversível",
  "Cupê",
]);

export function mapShopcarCategoryToForm(raw: string): string {
  const t = raw.trim();
  if (FORM_CATEGORIES.has(t)) return t;
  if (t === "Outros" || !t) return "Hatch";
  return "Hatch";
}

function normName(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim();
}

const PALETTE_SET = new Set<string>(CAR_FORM_COLORS);

/**
 * Cor do Shopcar → opção do select (lista feminina) ou "Outra" com texto livre.
 * Igualdade exata ou ignorando maiúsculas/acentos frente à paleta.
 */
export function mapShopcarColorToForm(
  raw: string,
): { color: string; customColor: string } {
  const t = raw.trim();
  if (!t) return { color: "", customColor: "" };
  if (PALETTE_SET.has(t)) return { color: t, customColor: "" };
  const nt = normName(t);
  const hit = CAR_FORM_COLORS.find((c) => normName(c) === nt);
  if (hit) return { color: hit, customColor: "" };
  return { color: "Outra", customColor: t };
}

/** Marca opcionais do scraper como checked quando o nome coincide com a lista padrão. */
export function mergeShopcarFeaturesIntoForm(
  prev: VehicleFeature[],
  scraped: { name: string; checked: boolean; category: string }[],
): VehicleFeature[] {
  if (!scraped.length) return prev;
  const byNorm = new Map<string, boolean>();
  for (const s of scraped) {
    if (s.checked) byNorm.set(normName(s.name), true);
  }
  return prev.map((f) =>
    byNorm.has(normName(f.name)) ? { ...f, checked: true } : f,
  );
}
