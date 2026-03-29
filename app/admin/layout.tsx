"use client";

import { ReactNode, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Car,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Motorbike,
  Globe,
  Plus,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { shopcarImportAllowed } from "@/lib/admin/shopcar-import-flags";

interface AdminLayoutProps {
  children: ReactNode;
}

const navigationBase: {
  name: string;
  href: string;
  icon: typeof LayoutDashboard;
  createHref?: string;
  openInNewTab?: boolean;
}[] = [
  {
    name: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Carros",
    href: "/admin/cars",
    icon: Car,
    createHref: "/admin/cars/new",
  },
  {
    name: "Motos",
    href: "/admin/motorcycles",
    icon: Motorbike,
    createHref: "/admin/motorcycles/new",
  },
];

const navigation: typeof navigationBase = shopcarImportAllowed()
  ? [
      ...navigationBase,
      {
        name: "Import Shopcar",
        href: "/admin/script",
        icon: Upload,
      },
      {
        name: "Site Público",
        href: "/",
        icon: Globe,
        openInNewTab: true,
      },
    ]
  : [
      ...navigationBase,
      {
        name: "Site Público",
        href: "/",
        icon: Globe,
        openInNewTab: true,
      },
    ];

export default function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Não mostrar layout na página de login
  if (pathname === "/admin") {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin");
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black">
      {/* Sidebar Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-gray-900/95 backdrop-blur-sm border-r border-gray-800 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-6 border-b border-gray-800">
            <h1 className="text-2xl text-white font-bold">
              Sema <span className="text-green-500">Admin</span>
            </h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-gray-400 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => {
              const isActive =
                pathname === item.href ||
                pathname?.startsWith(item.href + "/");
              return (
                <div
                  key={item.name}
                  className={`flex items-center gap-1 rounded-lg px-2 py-1.5 pr-1 ${
                    isActive
                      ? "bg-green-500/10 border border-green-500/30"
                      : "hover:bg-gray-800/50"
                  }`}
                >
                  <Link
                    href={item.href}
                    target={item.openInNewTab ? "_blank" : undefined}
                    rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex min-w-0 flex-1 items-center gap-3 rounded-md px-2 py-2 transition-all ${
                      isActive
                        ? "text-green-500"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    <item.icon size={20} className="shrink-0" />
                    <span className="font-medium truncate">{item.name}</span>
                  </Link>
                  {item.createHref && (
                    <Link
                      href={item.createHref}
                      onClick={() => setSidebarOpen(false)}
                      title={`Novo ${item.name === "Carros" ? "carro" : "moto"}`}
                      aria-label={`Adicionar ${item.name === "Carros" ? "carro" : "moto"}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-green-500/20 hover:text-green-400"
                    >
                      <Plus size={20} />
                    </Link>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Logout Button */}
          <div className="p-4 border-t border-gray-800">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
            >
              <LogOut size={20} />
              <span className="font-medium">Sair</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Bar */}
        <header className="bg-gray-900/50 backdrop-blur-sm border-b border-gray-800 sticky top-0 z-30">
          <div className="flex items-center justify-between px-4 py-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-gray-400 hover:text-white transition-colors"
            >
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-4 ml-auto">
              <div className="text-right hidden sm:block">
                <p className="text-sm text-gray-400">Bem-vindo,</p>
                <p className="text-sm font-medium text-white">Administrador</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
