"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Header from "@/app/components/sections/Header";
import Footer from "@/app/components/sections/Footer";

const ADMIN_PREFIX = "/admin";

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const isAdmin =
    pathname === ADMIN_PREFIX || pathname.startsWith(`${ADMIN_PREFIX}/`);

  if (isAdmin) {
    return <>{children}</>;
  }

  const isHome = pathname === "/";

  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <Header />
      <div
        className={
          isHome
            ? "flex flex-1 flex-col"
            : "flex flex-1 flex-col pt-16 md:pt-20"
        }
      >
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
