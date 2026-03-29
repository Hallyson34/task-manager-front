"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

/** Mesma query do FeaturedSlider (até 10 itens para o slider). */
const FEATURED_QUERY =
  "featured=true&active=true&limit=10&sortBy=createdAt&sortOrder=desc";

/** Primeira página da listagem pública (igual /carros e /motos sem filtros). */
const LIST_PAGE1_QUERY =
  "page=1&limit=100&active=true&sortBy=createdAt&sortOrder=desc";

export type CatalogPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type CatalogListPayload<T = unknown> = {
  data: T[];
  pagination: CatalogPagination;
};

export type VehicleCatalogContextValue = {
  isReady: boolean;
  /** Exibir seção / nav “Carros” (destaques) na home */
  hasFeaturedCars: boolean;
  /** Exibir seção / nav “Motos” na home */
  hasFeaturedMotorcycles: boolean;
  featuredCars: unknown[];
  featuredMotorcycles: unknown[];
  /**
   * Dados da primeira página de listagem (uso único por abas do browser).
   * Chame ao montar /carros com filtros iniciais vazios.
   */
  consumeInitialCarsListing: () => CatalogListPayload | null;
  consumeInitialMotorcyclesListing: () => CatalogListPayload | null;
  refresh: () => Promise<void>;
};

const VehicleCatalogContext = createContext<VehicleCatalogContextValue | null>(
  null,
);

export function VehicleCatalogProvider({ children }: { children: ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [hasFeaturedCars, setHasFeaturedCars] = useState(false);
  const [hasFeaturedMotorcycles, setHasFeaturedMotorcycles] = useState(false);
  const [featuredCars, setFeaturedCars] = useState<unknown[]>([]);
  const [featuredMotorcycles, setFeaturedMotorcycles] = useState<unknown[]>(
    [],
  );

  const carsListingRef = useRef<CatalogListPayload | null>(null);
  const motosListingRef = useRef<CatalogListPayload | null>(null);
  const carsConsumedRef = useRef(false);
  const motosConsumedRef = useRef(false);

  const load = useCallback(async () => {
    setIsReady(false);
    try {
      const [fc, fm, lc, lm] = await Promise.all([
        fetch(`/api/cars?${FEATURED_QUERY}`).then((r) =>
          r.ok ? r.json() : Promise.reject(new Error("cars featured")),
        ),
        fetch(`/api/motorcycles?${FEATURED_QUERY}`).then((r) =>
          r.ok ? r.json() : Promise.reject(new Error("motorcycles featured")),
        ),
        fetch(`/api/cars?${LIST_PAGE1_QUERY}`).then((r) =>
          r.ok ? r.json() : Promise.reject(new Error("cars list")),
        ),
        fetch(`/api/motorcycles?${LIST_PAGE1_QUERY}`).then((r) =>
          r.ok ? r.json() : Promise.reject(new Error("motorcycles list")),
        ),
      ]);

      const fcRows = fc.data ?? [];
      const fmRows = fm.data ?? [];
      setFeaturedCars(fcRows);
      setFeaturedMotorcycles(fmRows);
      setHasFeaturedCars((fc.pagination?.total ?? fcRows.length) > 0);
      setHasFeaturedMotorcycles((fm.pagination?.total ?? fmRows.length) > 0);

      carsListingRef.current = {
        data: lc.data ?? [],
        pagination: lc.pagination,
      };
      motosListingRef.current = {
        data: lm.data ?? [],
        pagination: lm.pagination,
      };
      carsConsumedRef.current = false;
      motosConsumedRef.current = false;
    } catch (e) {
      console.error("[VehicleCatalog] Falha ao carregar catálogo:", e);
      setFeaturedCars([]);
      setFeaturedMotorcycles([]);
      setHasFeaturedCars(false);
      setHasFeaturedMotorcycles(false);
      carsListingRef.current = null;
      motosListingRef.current = null;
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const consumeInitialCarsListing = useCallback(() => {
    if (carsConsumedRef.current || !carsListingRef.current) return null;
    carsConsumedRef.current = true;
    return carsListingRef.current;
  }, []);

  const consumeInitialMotorcyclesListing = useCallback(() => {
    if (motosConsumedRef.current || !motosListingRef.current) return null;
    motosConsumedRef.current = true;
    return motosListingRef.current;
  }, []);

  const value = useMemo<VehicleCatalogContextValue>(
    () => ({
      isReady,
      hasFeaturedCars,
      hasFeaturedMotorcycles,
      featuredCars,
      featuredMotorcycles,
      consumeInitialCarsListing,
      consumeInitialMotorcyclesListing,
      refresh: load,
    }),
    [
      isReady,
      hasFeaturedCars,
      hasFeaturedMotorcycles,
      featuredCars,
      featuredMotorcycles,
      consumeInitialCarsListing,
      consumeInitialMotorcyclesListing,
      load,
    ],
  );

  return (
    <VehicleCatalogContext.Provider value={value}>
      {children}
    </VehicleCatalogContext.Provider>
  );
}

export function useVehicleCatalog(): VehicleCatalogContextValue {
  const ctx = useContext(VehicleCatalogContext);
  if (!ctx) {
    throw new Error(
      "useVehicleCatalog deve estar dentro de VehicleCatalogProvider",
    );
  }
  return ctx;
}

/** Para componentes que podem existir fora do provider (ex.: storybook). */
export function useVehicleCatalogOptional(): VehicleCatalogContextValue | null {
  return useContext(VehicleCatalogContext);
}
