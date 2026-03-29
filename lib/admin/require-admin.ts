import { NextResponse } from "next/server";
import { createClientServer } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

/** Valida sessão Supabase + perfil admin ativo. */
export async function requireAdmin(): Promise<
  | { ok: true; userId: string }
  | { ok: false; response: NextResponse }
> {
  const supabase = await createClientServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Não autenticado" }, { status: 401 }),
    };
  }
  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: { isAdmin: true, isActive: true },
  });
  if (!profile?.isActive) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Usuário inativo" }, { status: 403 }),
    };
  }
  if (!profile.isAdmin) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Acesso negado" }, { status: 403 }),
    };
  }
  return { ok: true, userId: user.id };
}
