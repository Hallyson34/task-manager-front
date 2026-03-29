"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import Link from "next/link";
import { Car, Bike, Loader2, AlertCircle, SearchX, Motorbike } from "lucide-react";
import {
  VehicleCardList,
  VehicleCardListSkeleton,
} from "@/app/components/ui/VehicleCardList";
import {
  VehicleFilters,
  type MotorcycleFilters,
} from "@/app/components/ui/VehicleFilters";
import { useVehicleCatalogOptional } from "@/contexts/VehicleCatalogContext";
import { areMotorcycleFiltersInitial } from "@/lib/catalog-listing";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface MotorcycleData {
  id: string;
  brand: string;
  model: string;
  version?: string;
  yearModel: number;
  price: number | string;
  mileage: number;
  color: string;
  style?: string;
  cylinderCapacity?: string;
  slug: string;
  images: string[];
  highlights?: string;
  active: boolean;
  sold: boolean;
  featured: boolean;
  viewCount: number;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */
const INITIAL_FILTERS: MotorcycleFilters = {
  search: "",
  brand: "",
  model: "",
  yearMin: "",
  yearMax: "",
  priceMin: "",
  priceMax: "",
  style: "",
  cylinderCapacity: "",
  sortBy: "createdAt",
  sortOrder: "desc",
};

const ITEMS_PER_PAGE = 20;

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function MotorcyclesListPage() {
  const catalog = useVehicleCatalogOptional();
  const [motorcycles, setMotorcycles] = useState<MotorcycleData[]>([]);
  const [allMotorcyclesOptions, setAllMotorcyclesOptions] = useState<MotorcycleData[]>([]);
  const [filters, setFilters] = useState<MotorcycleFilters>(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isFirstLoad = useRef(true);
  const availableBrands = useMemo(
    () =>
      Array.from(
        new Set(
          (allMotorcyclesOptions.length > 0 ? allMotorcyclesOptions : motorcycles)
            .map((moto) => moto.brand)
            .filter(Boolean),
        ),
      ).sort((a, b) => a.localeCompare(b, "pt-BR")),
    [allMotorcyclesOptions, motorcycles],
  );
  const availableModels = useMemo(() => {
    const source = filters.brand
      ? (allMotorcyclesOptions.length > 0 ? allMotorcyclesOptions : motorcycles).filter(
          (moto) => moto.brand === filters.brand,
        )
      : (allMotorcyclesOptions.length > 0 ? allMotorcyclesOptions : motorcycles);
    return Array.from(new Set(source.map((moto) => moto.model).filter(Boolean))).sort(
      (a, b) => a.localeCompare(b, "pt-BR"),
    );
  }, [allMotorcyclesOptions, motorcycles, filters.brand]);
  const availableYears = useMemo(() => {
    const base = allMotorcyclesOptions.length > 0 ? allMotorcyclesOptions : motorcycles;
    const source = base.filter((moto) => {
      if (filters.brand && moto.brand !== filters.brand) return false;
      if (filters.model && moto.model !== filters.model) return false;
      return true;
    });
    return Array.from(new Set(source.map((moto) => String(moto.yearModel)))).sort(
      (a, b) => Number(b) - Number(a),
    );
  }, [allMotorcyclesOptions, motorcycles, filters.brand, filters.model]);
  const availableStyles = useMemo(
    () =>
      Array.from(
        new Set(
          (allMotorcyclesOptions.length > 0 ? allMotorcyclesOptions : motorcycles)
            .map((moto) => moto.style)
            .filter(Boolean),
        ),
      ).sort((a, b) => String(a).localeCompare(String(b), "pt-BR")) as string[],
    [allMotorcyclesOptions, motorcycles],
  );
  const availableCylinderCapacities = useMemo(
    () =>
      Array.from(
        new Set(
          (allMotorcyclesOptions.length > 0 ? allMotorcyclesOptions : motorcycles)
            .map((moto) => moto.cylinderCapacity)
            .filter(Boolean),
        ),
      ).sort((a, b) => String(a).localeCompare(String(b), "pt-BR")) as string[],
    [allMotorcyclesOptions, motorcycles],
  );

  /* --- Query builder --- */
  const buildQueryString = useCallback(
    (pageNum: number) => {
      const params = new URLSearchParams();
      params.set("page", String(pageNum));
      params.set("limit", String(ITEMS_PER_PAGE));
      params.set("active", "true");

      const filterKeys = [
        "search",
        "brand",
        "model",
        "yearMin",
        "yearMax",
        "priceMin",
        "priceMax",
        "style",
        "cylinderCapacity",
        "sortBy",
        "sortOrder",
      ] as const;

      filterKeys.forEach((key) => {
        const value = filters[key];
        if (value) params.set(key, value);
      });

      return params.toString();
    },
    [filters],
  );

  /* --- Fetch --- */
  const fetchMotorcycles = useCallback(
    async (pageNum: number, append: boolean = false) => {
      try {
        if (append) setIsLoadingMore(true);
        else setIsLoading(true);
        setError(null);

        const qs = buildQueryString(pageNum);
        const response = await fetch(`/api/motorcycles?${qs}`);
        if (!response.ok) throw new Error("Erro ao carregar motos");

        const data = await response.json();

        setMotorcycles((prev) =>
          append ? [...prev, ...data.data] : data.data,
        );
        setTotalResults(data.pagination.total);
        setTotalPages(data.pagination.totalPages);
      } catch (err) {
        setError("Não foi possível carregar as motos. Tente novamente.");
        console.error(err);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
        isFirstLoad.current = false;
      }
    },
    [buildQueryString],
  );

  const loadMotorcycleFilterOptions = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: "1",
        limit: "1000",
        active: "true",
        sortBy: "createdAt",
        sortOrder: "desc",
      });
      const response = await fetch(`/api/motorcycles?${params.toString()}`);
      if (!response.ok) return;
      const data = await response.json();
      setAllMotorcyclesOptions(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      console.error("Erro ao carregar opções de filtros de motos:", err);
    }
  }, []);

  useEffect(() => {
    void loadMotorcycleFilterOptions();
  }, [loadMotorcycleFilterOptions]);

  /* --- Initial load & filter changes --- */
  useEffect(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    if (catalog && !catalog.isReady && areMotorcycleFiltersInitial(filters)) {
      return () => {
        if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      };
    }

    debounceTimerRef.current = setTimeout(
      () => {
        setPage(1);
        const canSeed =
          catalog &&
          catalog.isReady &&
          areMotorcycleFiltersInitial(filters) &&
          isFirstLoad.current;

        if (canSeed) {
          const seed = catalog.consumeInitialMotorcyclesListing();
          if (seed) {
            setMotorcycles(seed.data as MotorcycleData[]);
            setTotalResults(seed.pagination.total);
            setTotalPages(seed.pagination.totalPages);
            setError(null);
            setIsLoading(false);
            isFirstLoad.current = false;
            return;
          }
        }
        void fetchMotorcycles(1, false);
      },
      isFirstLoad.current ? 0 : 400,
    );

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [filters, catalog?.isReady, catalog, fetchMotorcycles]);

  /* --- Infinite scroll --- */
  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          !isLoading &&
          !isLoadingMore &&
          page < totalPages
        ) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchMotorcycles(nextPage, true);
        }
      },
      { threshold: 0.1, rootMargin: "200px" },
    );

    if (loadMoreRef.current) observerRef.current.observe(loadMoreRef.current);

    return () => observerRef.current?.disconnect();
  }, [page, totalPages, isLoading, isLoadingMore]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen bg-black text-white">
      {/* ═══════════ HERO ═══════════ */}
      <div className="relative overflow-hidden border-b border-zinc-800/60">
        {/* Ambient glow */}
        <div className="absolute inset-0 bg-gradient-to-b from-green-500/[0.03] to-transparent pointer-events-none" />
        <div className="absolute -top-20 left-1/4 w-72 h-72 bg-green-500/[0.06] rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 py-6 sm:py-8 relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="bg-green-600 p-1.5 rounded-lg shadow-lg shadow-green-600/20">
                <Motorbike size={16} className="text-white" />
              </div>
              <h1 className="text-lg font-bold text-white">Motos</h1>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-1 leading-tight">
              Encontre sua <span className="text-green-500">moto ideal</span>
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base">
              Revisadas, com procedência e prontas para rodar
            </p>
          </div>

        </div>
      </div>

      {/* ═══════════ MAIN CONTENT ═══════════ */}
      <main className="container mx-auto px-3 sm:px-4 py-5 pb-12">
        {/* Filters */}
        <div className="mb-5">
          <VehicleFilters
            filters={filters}
            onFilterChange={setFilters}
            type="motorcycle"
            totalResults={totalResults}
            availableMotorcycleBrands={availableBrands}
            availableMotorcycleModels={availableModels}
            availableMotorcycleYears={availableYears}
            availableMotorcycleStyles={availableStyles}
            availableMotorcycleCylinderCapacities={availableCylinderCapacities}
          />
        </div>

        {/* Error state */}
        {error && (
          <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-5">
            <AlertCircle className="text-red-400 flex-shrink-0" size={18} />
            <p className="text-red-400 text-sm flex-1">{error}</p>
            <button
              type="button"
              onClick={() => fetchMotorcycles(1, false)}
              className="text-sm text-red-400 hover:text-red-300 font-medium underline underline-offset-2 cursor-pointer"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {/* Loading skeleton */}
        {isLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <VehicleCardListSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Results grid */}
        {!isLoading && motorcycles.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {motorcycles.map((moto) => (
              <VehicleCardList key={moto.id} vehicle={moto} type="motorcycle" />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !error && motorcycles.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-zinc-900/80 border border-zinc-800/50 p-5 rounded-2xl mb-5">
              <SearchX size={32} className="text-zinc-600" />
            </div>
            <h3 className="text-lg font-semibold text-zinc-300 mb-1">
              Nenhuma moto encontrada
            </h3>
            <p className="text-sm text-zinc-500 max-w-md mb-5">
              Tente ajustar os filtros ou faça uma busca diferente.
            </p>
            <button
              type="button"
              onClick={() => setFilters(INITIAL_FILTERS)}
              className="
                text-sm text-green-500 hover:text-green-400 font-medium
                bg-green-500/10 border border-green-500/20
                px-4 py-2 rounded-lg
                transition-colors cursor-pointer
              "
            >
              Limpar todos os filtros
            </button>
          </div>
        )}

        {/* Infinite scroll trigger */}
        {!isLoading && page < totalPages && (
          <div ref={loadMoreRef} className="flex justify-center py-8">
            {isLoadingMore && (
              <div className="flex items-center gap-2 text-zinc-500">
                <Loader2 size={16} className="animate-spin text-green-500" />
                <span className="text-sm">Carregando mais motos…</span>
              </div>
            )}
          </div>
        )}

        {/* End of results */}
        {!isLoading && motorcycles.length > 0 && page >= totalPages && (
          <div className="text-center py-8">
            <p className="text-xs text-zinc-600">
              Todas as {totalResults} motos foram carregadas
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
