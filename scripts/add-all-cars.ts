/**
 * Importa veículos do Shopcar (JSON local) para o banco + Storage.
 *
 * Pré-requisitos:
 *   - `.env` com DATABASE_URL, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 *   - `sema-veiculos-shopcar/vehicles.json` e pasta de imagens (`images` ou `imagens`)
 *
 * Uso:
 *   npx tsx scripts/add-all-cars.ts              # importa tudo
 *   npx tsx scripts/add-all-cars.ts --dry-run    # só valida JSON e arquivos
 *   npx tsx scripts/add-all-cars.ts --limit=3    # primeiros N itens
 *
 * Imagens: conversão para WebP com qualidade máxima (sem recompressão agressiva;
 * as originais já foram otimizadas antes).
 */

import "dotenv/config";
import { existsSync } from "fs";
import { readFile } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";

import { createClient } from "@supabase/supabase-js";
import { Prisma } from "@prisma/client";
import sharp from "sharp";

import { prisma } from "../lib/prisma";
import { createUniqueCarSlugGlobal } from "../lib/cars/unique-car-slug";
import { resolveCarDisplayName } from "../lib/dto/car.dto";

/** Rode a partir da raiz do repositório: `npx tsx scripts/add-all-cars.ts` */
const ROOT = process.cwd();
const SHOPCAR_DIR = join(ROOT, "sema-veiculos-shopcar");
const VEHICLES_JSON = join(SHOPCAR_DIR, "vehicles.json");
const STORAGE_BUCKET = "vehicles";

/** WebP: qualidade máxima; não aplicar pipeline agressivo (originais já otimizadas). */
const WEBP_OPTIONS: sharp.WebpOptions = {
  quality: 100,
  effort: 2,
  smartSubsample: false,
};

interface ShopcarFeature {
  name: string;
  checked: boolean;
  category: string;
}

interface ShopcarVehicle {
  shopcarId?: string;
  brand: string;
  model: string;
  version?: string | null;
  name?: string;
  category: string;
  yearManufacture: number;
  yearModel: number;
  mileage: number | null;
  fuelType: string;
  transmission: string;
  engineSize?: string | null;
  color: string;
  price: number;
  doors: number | null;
  seats: number | null;
  features: ShopcarFeature[];
  licensePlateEnd?: string | null;
  observations?: string;
  highlights?: string;
  images: string[];
  imagesThumbnails: string[];
  imagePaths: string[];
  imageThumbnailPaths: string[];
  metaTitle?: string;
  metaDescription?: string;
  active?: boolean;
  featured?: boolean;
}

function parseArgs(): { dryRun: boolean; limit: number | null } {
  const dryRun = process.argv.includes("--dry-run");
  let limit: number | null = null;
  const lim = process.argv.find((a) => a.startsWith("--limit="));
  if (lim) {
    const n = Number(lim.split("=")[1]);
    if (Number.isFinite(n) && n > 0) limit = Math.floor(n);
  }
  return { dryRun, limit };
}

/** Tenta `images/` e `imagens/` (o JSON antigo usa o nome "imagens" nas URLs). */
function resolveImageBaseDir(): string {
  const images = join(SHOPCAR_DIR, "images");
  const imagens = join(SHOPCAR_DIR, "imagens");
  if (existsSync(images)) return images;
  if (existsSync(imagens)) return imagens;
  throw new Error(
    `Nenhuma pasta encontrada: ${images} nem ${imagens}. Coloque as imagens em sema-veiculos-shopcar/images (ou imagens).`,
  );
}

async function fileToWebpBuffer(absolutePath: string): Promise<Buffer> {
  const input = await readFile(absolutePath);
  const meta = await sharp(input).metadata();
  if (meta.format === "webp") {
    return input;
  }
  return sharp(input).rotate().webp(WEBP_OPTIONS).toBuffer();
}

function getStorageAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SERVICE_KEY ||
    process.env.SUPABASE_SERVICE_ROLE;
  if (!url || !key) {
    throw new Error(
      "Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env",
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function uploadWebpPair(
  storage: ReturnType<typeof getStorageAdmin>,
  carId: string,
  index: number,
  fullWebp: Buffer,
  thumbWebp: Buffer,
): Promise<{
  fullUrl: string;
  thumbUrl: string;
  fullPath: string;
  thumbPath: string;
}> {
  const fullPath = `cars/${carId}/${index}.webp`;
  const thumbPath = `cars/${carId}/thumb_${index}.webp`;
  const bucket = storage.storage.from(STORAGE_BUCKET);

  const [fullRes, thumbRes] = await Promise.all([
    bucket.upload(fullPath, fullWebp, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: true,
    }),
    bucket.upload(thumbPath, thumbWebp, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: true,
    }),
  ]);

  if (fullRes.error) throw new Error(`Upload ${fullPath}: ${fullRes.error.message}`);
  if (thumbRes.error) throw new Error(`Upload ${thumbPath}: ${thumbRes.error.message}`);

  const fullUrl = bucket.getPublicUrl(fullPath).data.publicUrl;
  const thumbUrl = bucket.getPublicUrl(thumbPath).data.publicUrl;
  return { fullUrl, thumbUrl, fullPath, thumbPath };
}

function normalizeFeatures(raw: ShopcarFeature[]): Prisma.InputJsonValue {
  return raw.map((f) => ({
    category: f.category,
    name: f.name,
    checked: f.checked,
  }));
}

async function importOne(
  v: ShopcarVehicle,
  imageBaseDir: string,
  dryRun: boolean,
): Promise<void> {
  const id = randomUUID();
  const doors = v.doors != null && v.doors >= 2 && v.doors <= 5 ? v.doors : 4;
  const seats = v.seats != null && v.seats >= 2 && v.seats <= 9 ? v.seats : 5;
  const name = resolveCarDisplayName({
    name: v.name,
    brand: v.brand,
    model: v.model,
    version: v.version,
  });
  const versionNorm =
    v.version != null && String(v.version).trim() !== ""
      ? String(v.version).trim().slice(0, 100)
      : null;

  const n = v.imagePaths.length;
  if (v.imagesThumbnails.length !== n || v.imageThumbnailPaths.length !== n) {
    throw new Error(
      `Arrays de imagem com tamanhos diferentes (shopcarId=${v.shopcarId ?? "?"})`,
    );
  }

  const imagePublicUrls: string[] = [];
  const thumbPublicUrls: string[] = [];
  const storedFullPaths: string[] = [];
  const storedThumbPaths: string[] = [];

  if (!dryRun) {
    const storage = getStorageAdmin();
    for (let i = 0; i < n; i++) {
      const relFull = v.imagePaths[i];
      const relThumb = v.imageThumbnailPaths[i];
      const pathFull = join(imageBaseDir, relFull);
      const pathThumb = join(imageBaseDir, relThumb);
      if (!existsSync(pathFull)) {
        throw new Error(`Arquivo ausente: ${pathFull}`);
      }
      if (!existsSync(pathThumb)) {
        throw new Error(`Arquivo ausente: ${pathThumb}`);
      }

      const [fullWebp, thumbWebp] = await Promise.all([
        fileToWebpBuffer(pathFull),
        fileToWebpBuffer(pathThumb),
      ]);

      const uploaded = await uploadWebpPair(storage, id, i, fullWebp, thumbWebp);
      imagePublicUrls.push(uploaded.fullUrl);
      thumbPublicUrls.push(uploaded.thumbUrl);
      storedFullPaths.push(uploaded.fullPath);
      storedThumbPaths.push(uploaded.thumbPath);
    }
  }

  const slug = await createUniqueCarSlugGlobal(
    v.brand,
    v.model,
    v.yearModel,
    v.color,
  );

  if (dryRun) {
    console.log(
      `[dry-run] ${name} | ${v.shopcarId ?? "?"} | ${n} imgs | slug=${slug}`,
    );
    return;
  }

  await prisma.car.create({
    data: {
      id,
      brand: v.brand.slice(0, 100),
      model: v.model.slice(0, 100),
      version: versionNorm,
      name: name.slice(0, 255),
      category: v.category.slice(0, 50),
      yearManufacture: v.yearManufacture,
      yearModel: v.yearModel,
      mileage: v.mileage ?? undefined,
      fuelType: v.fuelType.slice(0, 50),
      transmission: v.transmission.slice(0, 50),
      engineSize: v.engineSize?.slice(0, 20) ?? undefined,
      color: v.color.slice(0, 50),
      price: new Prisma.Decimal(v.price),
      doors,
      seats,
      features: normalizeFeatures(v.features),
      licensePlateEnd: v.licensePlateEnd?.slice(0, 1) ?? undefined,
      observations: v.observations?.trim() || undefined,
      highlights: v.highlights?.trim() || undefined,
      images: imagePublicUrls,
      imagesThumbnails: thumbPublicUrls,
      imagePaths: storedFullPaths,
      imageThumbnailPaths: storedThumbPaths,
      slug,
      metaTitle: v.metaTitle?.slice(0, 100) ?? undefined,
      metaDescription: v.metaDescription?.slice(0, 200) ?? undefined,
      active: v.active ?? true,
      featured: v.featured ?? false,
    } as Prisma.CarUncheckedCreateInput,
  });

  console.log(`OK ${name} (${id})`);
}

async function main() {
  const { dryRun, limit } = parseArgs();

  if (!existsSync(VEHICLES_JSON)) {
    throw new Error(`Arquivo não encontrado: ${VEHICLES_JSON}`);
  }

  const raw = JSON.parse(
    await readFile(VEHICLES_JSON, "utf-8"),
  ) as ShopcarVehicle[];
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error("vehicles.json vazio ou inválido");
  }

  const imageBaseDir = resolveImageBaseDir();
  let list = limit != null ? raw.slice(0, limit) : raw;

  console.log(
    `Itens: ${list.length}${limit != null ? ` (limit ${limit})` : ""} | dry-run=${dryRun} | imagens em: ${imageBaseDir}`,
  );

  for (const v of list) {
    try {
      await importOne(v, imageBaseDir, dryRun);
    } catch (e) {
      console.error(
        `ERRO shopcarId=${v.shopcarId ?? "?"} ${v.brand} ${v.model}:`,
        e,
      );
      throw e;
    }
  }

  console.log("Concluído.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
