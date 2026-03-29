// POST /api/cars/batch — cadastro em lote (transação atômica)
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClientServer } from "@/lib/supabase/server";
import {
  createCarBatchSchema,
  resolveCarDisplayName,
} from "@/lib/dto/car.dto";
import { createUniqueCarSlug } from "@/lib/cars/unique-car-slug";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClientServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const body = await request.json();
    const validation = createCarBatchSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error:
            validation.error.issues[0]?.message ?? "Dados inválidos",
          issues: validation.error.issues,
        },
        { status: 400 },
      );
    }

    const { cars } = validation.data;

    try {
      const created = await prisma.$transaction(async (tx) => {
        const rows: Awaited<ReturnType<typeof tx.car.create>>[] = [];
        for (const data of cars) {
          const slug = await createUniqueCarSlug(
            tx,
            data.brand,
            data.model,
            data.yearModel,
            data.color,
          );
          const name = resolveCarDisplayName({
            name: data.name,
            brand: data.brand,
            model: data.model,
            version: data.version,
          });
          if (!name.trim()) {
            throw new Error("Nome do carro inválido em um dos itens do lote");
          }
          const versionNorm =
            data.version != null && String(data.version).trim() !== ""
              ? String(data.version).trim()
              : null;
          const createData: Record<string, unknown> = {
            ...data,
            name,
            version: versionNorm,
            slug,
            imagesThumbnails: data.imagesThumbnails ?? [],
            imagePaths: data.imagePaths ?? [],
            imageThumbnailPaths: data.imageThumbnailPaths ?? [],
            createdById: user.id,
          };
          if (data.id) createData.id = data.id;
          rows.push(
            await tx.car.create({
              data: createData as Parameters<typeof tx.car.create>[0]["data"],
            }),
          );
        }
        return rows;
      });

      return NextResponse.json(
        {
          count: created.length,
          cars: created,
        },
        { status: 201 },
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      if (msg.includes("slug único")) {
        return NextResponse.json(
          { error: "Não foi possível gerar slug único para um dos itens" },
          { status: 500 },
        );
      }
      throw e;
    }
  } catch (error) {
    console.error("Create cars batch error:", error);
    return NextResponse.json(
      { error: "Erro ao cadastrar carros em lote" },
      { status: 500 },
    );
  }
}
