import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  generateSlug,
  randomFourDigitSuffix,
  withNumericSlugSuffix,
} from "@/lib/seo";

type DbClient = Pick<Prisma.TransactionClient, "car">;

/**
 * Gera slug único para carro (usa prisma ou client de transação).
 */
export async function createUniqueCarSlug(
  db: DbClient,
  brand: string,
  model: string,
  yearModel: number,
  color: string,
): Promise<string> {
  const baseSlug = generateSlug(brand, model, yearModel, color);
  let slug = withNumericSlugSuffix(baseSlug, randomFourDigitSuffix());
  for (let attempts = 0; attempts < 30; attempts++) {
    const existing = await db.car.findUnique({ where: { slug } });
    if (!existing) return slug;
    slug = withNumericSlugSuffix(baseSlug, randomFourDigitSuffix());
  }
  throw new Error("Não foi possível gerar slug único");
}

/** Atalho fora de transação */
export async function createUniqueCarSlugGlobal(
  brand: string,
  model: string,
  yearModel: number,
  color: string,
): Promise<string> {
  return createUniqueCarSlug(prisma, brand, model, yearModel, color);
}
