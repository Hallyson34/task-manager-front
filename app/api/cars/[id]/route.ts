// app/api/cars/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClientServer } from "../../../../lib/supabase/server";
import {
  updateCarSchema,
  resolveCarDisplayName,
} from "../../../../lib/dto/car.dto";
import { createAuditLog, getClientIP, getUserAgent } from "../../../../lib/audit";
import {
  generateSlug,
  randomFourDigitSuffix,
  withNumericSlugSuffix,
} from "../../../../lib/seo";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * GET /api/cars/:id - Buscar carro por ID (UUID) ou por slug
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const isUuid = UUID_REGEX.test(id);
    const car = await prisma.car.findUnique({
      where: isUuid ? { id } : { slug: id },
      include: {
        createdBy: { select: { name: true } },
        updatedBy: { select: { name: true } },
      },
    });

    if (!car || car.deletedAt) {
      return NextResponse.json(
        { error: "Carro não encontrado" },
        { status: 404 },
      );
    }

    return NextResponse.json(car);
  } catch (error) {
    console.error("Get car error:", error);
    return NextResponse.json(
      { error: "Erro ao buscar carro" },
      { status: 500 },
    );
  }
}

/**
 * PATCH /api/cars/:id - Atualizar carro
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createClientServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const validation = updateCarSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0]?.message ?? 'Dados inválidos' },
        { status: 400 },
      );
    }

    /** Só chaves enviadas no JSON — evita que `.default([])` do Zod em `partial()` sobrescreva imagens com array vazio. */
    const requestedKeys = new Set(
      Object.keys(body).filter((k) => k !== "id"),
    );

    // Buscar estado anterior (para auditoria)
    const carBefore = await prisma.car.findUnique({ where: { id } });

    if (!carBefore || carBefore.deletedAt) {
      return NextResponse.json(
        { error: "Carro não encontrado" },
        { status: 404 },
      );
    }

    const data = validation.data;

    const updatePayload: Record<string, unknown> = {
      updatedById: user.id,
    };

    for (const key of requestedKeys) {
      if (!Object.prototype.hasOwnProperty.call(data, key)) continue;
      updatePayload[key] = (data as Record<string, unknown>)[key];
    }

    if (requestedKeys.has("name")) {
      updatePayload.name = resolveCarDisplayName({
        name: data.name,
        brand: (data.brand ?? carBefore.brand) as string,
        model: (data.model ?? carBefore.model) as string,
        version:
          data.version !== undefined ? data.version : carBefore.version,
      });
    }
    if (requestedKeys.has("version")) {
      updatePayload.version =
        data.version == null || String(data.version).trim() === ""
          ? null
          : String(data.version).trim();
    }

    const slugFieldsChanged =
      (data.brand !== undefined && data.brand !== carBefore.brand) ||
      (data.model !== undefined && data.model !== carBefore.model) ||
      (data.yearModel !== undefined && data.yearModel !== carBefore.yearModel) ||
      (data.color !== undefined && data.color !== carBefore.color);

    if (slugFieldsChanged) {
      const brand = (data.brand ?? carBefore.brand) as string;
      const model = (data.model ?? carBefore.model) as string;
      const yearModel = (data.yearModel ?? carBefore.yearModel) as number;
      const color = (data.color ?? carBefore.color) as string;
      const baseSlug = generateSlug(brand, model, yearModel, color);
      let slug = withNumericSlugSuffix(baseSlug, randomFourDigitSuffix());
      let attempts = 0;
      while (attempts < 30) {
        const existing = await prisma.car.findFirst({
          where: {
            slug,
            NOT: { id },
          },
          select: { id: true },
        });
        if (!existing) break;
        slug = withNumericSlugSuffix(baseSlug, randomFourDigitSuffix());
        attempts++;
      }
      if (attempts >= 30) {
        return NextResponse.json(
          { error: "Não foi possível gerar slug único" },
          { status: 500 },
        );
      }
      updatePayload.slug = slug;
    }

    const carAfter = await prisma.car.update({
      where: { id },
      data: updatePayload as any,
    });

    // Auditoria
    await createAuditLog({
      userId: user.id,
      entityType: "Car",
      entityId: id,
      action: "UPDATE",
      before: carBefore,
      after: carAfter,
      ipAddress: getClientIP(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json(carAfter);
  } catch (error) {
    console.error("Update car error:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar carro" },
      { status: 500 },
    );
  }
}

/**
 * DELETE /api/cars/:id - Soft delete
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createClientServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const carBefore = await prisma.car.findUnique({ where: { id } });

    if (!carBefore || carBefore.deletedAt) {
      return NextResponse.json(
        { error: "Carro não encontrado" },
        { status: 404 },
      );
    }

    // Soft delete
    const carAfter = await prisma.car.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedById: user.id,
        active: false,
      },
    });

    // Auditoria
    await createAuditLog({
      userId: user.id,
      entityType: "Car",
      entityId: id,
      action: "DELETE",
      before: carBefore,
      after: carAfter,
      ipAddress: getClientIP(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({ message: "Carro removido com sucesso" });
  } catch (error) {
    console.error("Delete car error:", error);
    return NextResponse.json(
      { error: "Erro ao remover carro" },
      { status: 500 },
    );
  }
}
