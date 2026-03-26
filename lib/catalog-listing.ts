import type { CarFilters, MotorcycleFilters } from "@/app/components/ui/VehicleFilters";

/** Filtros equivalentes à primeira página consumida pelo VehicleCatalog (sem filtros do usuário). */
export function areCarFiltersInitial(f: CarFilters): boolean {
  return (
    !f.search &&
    !f.brand &&
    !f.model &&
    !f.yearMin &&
    !f.yearMax &&
    !f.priceMin &&
    !f.priceMax &&
    !f.category &&
    f.sortBy === "createdAt" &&
    f.sortOrder === "desc"
  );
}

export function areMotorcycleFiltersInitial(f: MotorcycleFilters): boolean {
  return (
    !f.search &&
    !f.brand &&
    !f.model &&
    !f.yearMin &&
    !f.yearMax &&
    !f.priceMin &&
    !f.priceMax &&
    !f.style &&
    !f.cylinderCapacity &&
    f.sortBy === "createdAt" &&
    f.sortOrder === "desc"
  );
}
