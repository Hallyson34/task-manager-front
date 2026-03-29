// Next.js: middleware deve ficar na raiz do projeto (não em app/)
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const pathname = request.nextUrl.pathname;
  /** Formulário de login vive em `app/admin/page.tsx` (rota `/admin`). */
  const isAdminLoginRoute = pathname === "/admin" || pathname === "/admin/";

  const isAuthPage =
    pathname.startsWith("/login") ||
    pathname.startsWith("/auth") ||
    isAdminLoginRoute;

  const isAdminPage = pathname.startsWith("/admin");
  const isApiRoute = pathname.startsWith("/api");

  if (!session && isAdminPage && !isAdminLoginRoute) {
    const redirectUrl = new URL("/admin", request.url);
    redirectUrl.searchParams.set(
      "redirect",
      pathname + request.nextUrl.search,
    );
    return NextResponse.redirect(redirectUrl);
  }

  if (
    session &&
    isAuthPage &&
    !pathname.includes("/update-password")
  ) {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  if (session && isAdminPage && !isApiRoute) {
    try {
      const baseUrl = request.nextUrl.origin;
      const userResponse = await fetch(`${baseUrl}/api/auth/me`, {
        headers: {
          cookie: request.headers.get("cookie") || "",
        },
      });

      if (!userResponse.ok) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }

      const user = await userResponse.json();

      if (!user.isAdmin) {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    } catch (error) {
      console.error("Middleware error:", error);
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
