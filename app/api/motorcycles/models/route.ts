import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

const MODELS_FILE = path.join(process.cwd(), "data", "motorcycles.json");

/** Modelo de moto: cilindradas (cc) e estilo */
export type ModelMotorcycleValue = { cc: number; style: string };
/** Marca -> { Modelo -> { cc, style } } */
export type ModelMotorcyclesData = Record<
  string,
  Record<string, ModelMotorcycleValue>
>;

const MOTORCYCLE_STYLES = [
  "Street",
  "Sport",
  "Custom",
  "Trail",
  "Touring",
  "Scooter",
  "Naked",
] as const;

async function readModelsFile(): Promise<ModelMotorcyclesData> {
  const raw = await fs.readFile(MODELS_FILE, "utf-8");
  return JSON.parse(raw) as ModelMotorcyclesData;
}

async function writeModelsFile(data: ModelMotorcyclesData): Promise<void> {
  await fs.writeFile(MODELS_FILE, JSON.stringify(data, null, 2), "utf-8");
}

/**
 * GET /api/motorcycles/models
 * Retorna marcas e modelos (marca -> modelo -> { cc, style }).
 */
export async function GET() {
  try {
    const data = await readModelsFile();
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/motorcycles/models:", error);
    return NextResponse.json(
      { error: "Falha ao carregar marcas e modelos de motos" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/motorcycles/models
 * Body: { type: "brand", name: string } ou { type: "model", brand: string, name: string, style: string, cylinderCapacity: number }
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
        .reduce<ModelMotorcyclesData>((acc, key) => {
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
      typeof body.style === "string" &&
      (typeof body.cylinderCapacity === "number" ||
        (typeof body.cylinderCapacity === "string" &&
          !Number.isNaN(Number(body.cylinderCapacity))))
    ) {
      const brand = (body.brand as string).trim();
      const name = (body.name as string).trim();
      const style = (body.style as string).trim();
      const cylinderCapacity =
        typeof body.cylinderCapacity === "number"
          ? body.cylinderCapacity
          : Number(body.cylinderCapacity);
      if (!brand || !name || !style) {
        return NextResponse.json(
          { error: "Marca, modelo e estilo são obrigatórios" },
          { status: 400 }
        );
      }
      if (
        !MOTORCYCLE_STYLES.includes(style as (typeof MOTORCYCLE_STYLES)[number])
      ) {
        return NextResponse.json(
          { error: `Estilo inválido. Use: ${MOTORCYCLE_STYLES.join(", ")}` },
          { status: 400 }
        );
      }
      if (
        !Number.isFinite(cylinderCapacity) ||
        cylinderCapacity <= 0 ||
        cylinderCapacity > 3000
      ) {
        return NextResponse.json(
          { error: "Cilindradas deve ser um número entre 1 e 3000" },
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
      data[brand] = {
        ...data[brand],
        [name]: { cc: cylinderCapacity, style },
      };
      const sortedModels = Object.keys(data[brand])
        .sort()
        .reduce<Record<string, ModelMotorcycleValue>>((acc, k) => {
          acc[k] = data[brand][k];
          return acc;
        }, {});
      data[brand] = sortedModels;
      await writeModelsFile(data);
      return NextResponse.json(data);
    }

    return NextResponse.json(
      {
        error:
          "Body inválido. Use { type: 'brand', name } ou { type: 'model', brand, name, style, cylinderCapacity }.",
      },
      { status: 400 }
    );
  } catch (error) {
    console.error("POST /api/motorcycles/models:", error);
    return NextResponse.json(
      { error: "Falha ao salvar marca/modelo" },
      { status: 500 }
    );
  }
}
