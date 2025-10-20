import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const token = req.cookies.get("accessToken")?.value;
  const rolesCookie = req.cookies.get("roles")?.value;
  let roles: string[] = [];

  try {
    roles = rolesCookie ? JSON.parse(rolesCookie) : [];
  } catch {
    roles = [];
  }

  const publicRoutes = ["/", "/create-user"];

  if (publicRoutes.includes(pathname)) return NextResponse.next();

  if (!token) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (pathname.startsWith("/admin") && !roles.includes("ADMIN")) {
    return NextResponse.redirect(new URL("/tasks", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
