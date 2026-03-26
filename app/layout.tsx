import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { VehicleCatalogRoot } from "./vehicle-catalog-root";
import { SiteShell } from "./site-shell";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sema Veículos - Os melhores seminovos em Campo Grande MS",
  description:
    "Carros e motos seminovos com procedência garantida. Financiamento facilitado, veículos periciados e revisados. A melhor loja de seminovos de Campo Grande - MS.",
  keywords: [
    "seminovos",
    "carros usados",
    "motos usadas",
    "campo grande",
    "financiamento",
    "veículos",
  ],
  openGraph: {
    title: "Sema Veículos - Seminovos",
    description:
      "Carros e motos seminovos com procedência garantida em Campo Grande - MS",
    type: "website",
    locale: "pt_BR",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        <VehicleCatalogRoot>
          <SiteShell>{children}</SiteShell>
        </VehicleCatalogRoot>
      </body>
    </html>
  );
}
