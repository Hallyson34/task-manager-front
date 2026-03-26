"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import Link from "next/link";
import { Car, Bike, Loader2, AlertCircle, SearchX } from "lucide-react";
import {
  VehicleCardList,
  VehicleCardListSkeleton,
} from "@/app/components/ui/VehicleCardList";
import {
  VehicleFilters,
  type CarFilters,
} from "@/app/components/ui/VehicleFilters";
import { useVehicleCatalogOptional } from "@/contexts/VehicleCatalogContext";
import { areCarFiltersInitial } from "@/lib/catalog-listing";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface CarData {
  id: string;
  brand: string;
  model: string;
  version?: string;
  category?: string;
  yearModel: number;
  price: number | string;
  mileage: number;
  color: string;
  fuelType: string;
  transmission: string;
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
const INITIAL_FILTERS: CarFilters = {
  search: "",
  brand: "",
  model: "",
  yearMin: "",
  yearMax: "",
  priceMin: "",
  priceMax: "",
  category: "",
  sortBy: "createdAt",
  sortOrder: "desc",
};

const ITEMS_PER_PAGE = 20;

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function CarsListPage() {
  const catalog = useVehicleCatalogOptional();
  const [cars, setCars] = useState<CarData[]>([]);
  const [allCarsOptions, setAllCarsOptions] = useState<CarData[]>([]);
  const [filters, setFilters] = useState<CarFilters>(INITIAL_FILTERS);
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
          (allCarsOptions.length > 0 ? allCarsOptions : cars)
            .map((car) => car.brand)
            .filter(Boolean),
        ),
      ).sort(
        (a, b) => a.localeCompare(b, "pt-BR"),
      ),
    [allCarsOptions, cars],
  );
  const availableModels = useMemo(() => {
    const source = filters.brand
      ? (allCarsOptions.length > 0 ? allCarsOptions : cars).filter(
          (car) => car.brand === filters.brand,
        )
      : (allCarsOptions.length > 0 ? allCarsOptions : cars);
    return Array.from(new Set(source.map((car) => car.model).filter(Boolean))).sort(
      (a, b) => a.localeCompare(b, "pt-BR"),
    );
  }, [allCarsOptions, cars, filters.brand]);
  const availableYears = useMemo(() => {
    const base = allCarsOptions.length > 0 ? allCarsOptions : cars;
    const source = base.filter((car) => {
      if (filters.brand && car.brand !== filters.brand) return false;
      if (filters.model && car.model !== filters.model) return false;
      return true;
    });
    return Array.from(new Set(source.map((car) => String(car.yearModel)))).sort(
      (a, b) => Number(b) - Number(a),
    );
  }, [allCarsOptions, cars, filters.brand, filters.model]);
  const availableCategories = useMemo(
    () =>
      Array.from(
        new Set(
          (allCarsOptions.length > 0 ? allCarsOptions : cars)
            .map((car) => car.category)
            .filter(Boolean),
        ),
      ).sort((a, b) => String(a).localeCompare(String(b), "pt-BR")) as string[],
    [allCarsOptions, cars],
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
        "category",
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
  const fetchCars = useCallback(
    async (pageNum: number, append: boolean = false) => {
      try {
        if (append) setIsLoadingMore(true);
        else setIsLoading(true);
        setError(null);

        const qs = buildQueryString(pageNum);
        const response = await fetch(`/api/cars?${qs}`);
        if (!response.ok) throw new Error("Erro ao carregar carros");

        const data = await response.json();

        setCars((prev) => (append ? [...prev, ...data.data] : data.data));
        setTotalResults(data.pagination.total);
        setTotalPages(data.pagination.totalPages);
      } catch (err) {
        setError("Não foi possível carregar os carros. Tente novamente.");
        console.error(err);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
        isFirstLoad.current = false;
      }
    },
    [buildQueryString],
  );

  const loadCarsFilterOptions = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: "1",
        limit: "1000",
        active: "true",
        sortBy: "createdAt",
        sortOrder: "desc",
      });
      const response = await fetch(`/api/cars?${params.toString()}`);
      if (!response.ok) return;
      const data = await response.json();
      setAllCarsOptions(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      console.error("Erro ao carregar opções de filtros de carros:", err);
    }
  }, []);

  useEffect(() => {
    void loadCarsFilterOptions();
  }, [loadCarsFilterOptions]);

  /* --- Initial load & filter changes --- */
  useEffect(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    if (catalog && !catalog.isReady && areCarFiltersInitial(filters)) {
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
          areCarFiltersInitial(filters) &&
          isFirstLoad.current;

        if (canSeed) {
          const seed = catalog.consumeInitialCarsListing();
          if (seed) {
            setCars(seed.data as CarData[]);
            setTotalResults(seed.pagination.total);
            setTotalPages(seed.pagination.totalPages);
            setError(null);
            setIsLoading(false);
            isFirstLoad.current = false;
            return;
          }
        }
        void fetchCars(1, false);
      },
      isFirstLoad.current ? 0 : 400,
    );

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [filters, catalog?.isReady, catalog, fetchCars]);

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
          fetchCars(nextPage, true);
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
                <Car size={16} className="text-white" />
              </div>
              <h1 className="text-lg font-bold text-white">Carros</h1>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-1 leading-tight">
              Encontre seu <span className="text-green-500">carro ideal</span>
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base">
              Com procedência, revisados e prontos para rodar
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
            type="car"
            totalResults={totalResults}
            availableCarBrands={availableBrands}
            availableCarModels={availableModels}
            availableCarYears={availableYears}
            availableCarCategories={availableCategories}
          />
        </div>

        {/* Error state */}
        {error && (
          <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-5">
            <AlertCircle className="text-red-400 flex-shrink-0" size={18} />
            <p className="text-red-400 text-sm flex-1">{error}</p>
            <button
              type="button"
              onClick={() => fetchCars(1, false)}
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
        {!isLoading && cars.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {cars.map((car) => (
              <VehicleCardList key={car.id} vehicle={car} type="car" />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !error && cars.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-zinc-900/80 border border-zinc-800/50 p-5 rounded-2xl mb-5">
              <SearchX size={32} className="text-zinc-600" />
            </div>
            <h3 className="text-lg font-semibold text-zinc-300 mb-1">
              Nenhum carro encontrado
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
                <span className="text-sm">Carregando mais carros…</span>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
