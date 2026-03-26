import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

/** Mesmo formato que `data/index.ts` (modelCars); arquivo versionado no repo. */
const MODELS_FILE = path.join(process.cwd(), "data", "cars.json");

/** Marca -> { Modelo -> Categoria } */
export type ModelCarsData = Record<string, Record<string, string>>;

const CAR_CATEGORIES = [
  "Sedã",
  "Hatch",
  "SUV",
  "Pickup",
  "Van",
  "Conversível",
  "Cupê",
] as const;

async function readModelsFile(): Promise<ModelCarsData> {
  const raw = await fs.readFile(MODELS_FILE, "utf-8");
  return JSON.parse(raw) as ModelCarsData;
}

async function writeModelsFile(data: ModelCarsData): Promise<void> {
  await fs.writeFile(MODELS_FILE, JSON.stringify(data, null, 2), "utf-8");
}

/**
 * GET /api/cars/models
 * Retorna marcas e modelos (lido do arquivo em tempo de execução para refletir alterações).
 */
export async function GET() {
  try {
    const data = await readModelsFile();
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/cars/models:", error);
    return NextResponse.json(
      { error: "Falha ao carregar marcas e modelos" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/cars/models
 * Adiciona uma nova marca ou um novo modelo a uma marca existente.
 * Body: { type: "brand", name: "Nova Marca" } ou { type: "model", brand: "Fiat", name: "Novo Modelo" }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.type === "brand" && typeof body.name === "string") {
      const name = (body.name as string).trim();
      if (!name) {
        return NextResponse.json(
          { error: "Nome da marca é obrigatório" },
          { status: 400 }
        );
      }
      const data = await readModelsFile();
      if (data[name]) {
        return NextResponse.json(
          { error: "Esta marca já existe" },
          { status: 400 }
        );
      }
      data[name] = {};
      const sorted = Object.keys(data)
        .sort()
        .reduce<ModelCarsData>((acc, key) => {
          acc[key] = data[key];
          return acc;
        }, {});
      await writeModelsFile(sorted);
      return NextResponse.json(sorted);
    }

    if (
      body.type === "model" &&
      typeof body.brand === "string" &&
      typeof body.name === "string" &&
      typeof body.category === "string"
    ) {
      const brand = (body.brand as string).trim();
      const name = (body.name as string).trim();
      const category = (body.category as string).trim();
      if (!brand || !name || !category) {
        return NextResponse.json(
          { error: "Marca, modelo e categoria são obrigatórios" },
          { status: 400 }
        );
      }
      if (!CAR_CATEGORIES.includes(category as (typeof CAR_CATEGORIES)[number])) {
        return NextResponse.json(
          { error: `Categoria inválida. Use: ${CAR_CATEGORIES.join(", ")}` },
          { status: 400 }
        );
      }
      const data = await readModelsFile();
      if (!data[brand]) {
        return NextResponse.json(
          { error: "Marca não encontrada. Adicione a marca primeiro." },
          { status: 400 }
        );
      }
      if (data[brand][name]) {
        return NextResponse.json(
          { error: "Este modelo já existe para esta marca" },
          { status: 400 }
        );
      }
      data[brand] = { ...data[brand], [name]: category };
      const sortedModels = Object.keys(data[brand])
        .sort()
        .reduce<Record<string, string>>((acc, k) => {
          acc[k] = data[brand][k];
          return acc;
        }, {});
      data[brand] = sortedModels;
      await writeModelsFile(data);
      return NextResponse.json(data);
    }

    return NextResponse.json(
      { error: "Body inválido. Use { type: 'brand', name } ou { type: 'model', brand, name, category }." },
      { status: 400 }
    );
  } catch (error) {
    console.error("POST /api/cars/models:", error);
    return NextResponse.json(
      { error: "Falha ao salvar marca/modelo" },
      { status: 500 }
    );
  }
}
