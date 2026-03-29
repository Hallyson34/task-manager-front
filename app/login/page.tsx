import { redirect } from "next/navigation";

/** Compat: login real está em `/admin`; links antigos para `/login` redirecionam. */
export default async function LoginAliasPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const sp = await searchParams;
  const next = sp.redirect;
  if (typeof next === "string" && next.startsWith("/")) {
    redirect(`/admin?redirect=${encodeURIComponent(next)}`);
  }
  redirect("/admin");
}
