"use client";

import type { ReactNode } from "react";
import { VehicleCatalogProvider } from "@/contexts/VehicleCatalogContext";

export function VehicleCatalogRoot({ children }: { children: ReactNode }) {
  return <VehicleCatalogProvider>{children}</VehicleCatalogProvider>;
}
