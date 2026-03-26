"use client";

import { useState, useCallback, useRef } from "react";
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
  RotateCcw,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Filter types                                                       */
/* ------------------------------------------------------------------ */
export interface CarFilters {
  [key: string]: string;
  search: string;
  brand: string;
  model: string;
  yearMin: string;
  yearMax: string;
  priceMin: string;
  priceMax: string;
  category: string;
  sortBy: string;
  sortOrder: string;
}

export interface MotorcycleFilters {
  [key: string]: string;
  search: string;
  brand: string;
  model: string;
  yearMin: string;
  yearMax: string;
  priceMin: string;
  priceMax: string;
  style: string;
  cylinderCapacity: string;
  sortBy: string;
  sortOrder: string;
}

interface VehicleFiltersProps<T extends Record<string, string>> {
  filters: T;
  onFilterChange: (filters: T) => void;
  type: "car" | "motorcycle";
  totalResults: number;
  availableCarBrands?: string[];
  availableCarModels?: string[];
  availableCarYears?: string[];
  availableCarCategories?: string[];
  availableMotorcycleBrands?: string[];
  availableMotorcycleModels?: string[];
  availableMotorcycleYears?: string[];
  availableMotorcycleStyles?: string[];
  availableMotorcycleCylinderCapacities?: string[];
}

/* ------------------------------------------------------------------ */
/*  Predefined options                                                 */
/* ------------------------------------------------------------------ */
const CAR_BRANDS = [
  "Audi",
  "BMW",
  "BYD",
  "Caoa Chery",
  "Chevrolet",
  "Citroën",
  "Fiat",
  "Ford",
  "GWM",
  "Honda",
  "Hyundai",
  "JAC",
  "Jeep",
  "Kia",
  "Land Rover",
  "Mercedes-Benz",
  "Mitsubishi",
  "Nissan",
  "Peugeot",
  "RAM",
  "Renault",
  "Suzuki",
  "Toyota",
  "Volkswagen",
  "Volvo",
];

const MOTORCYCLE_BRANDS = [
  "BMW",
  "Dafra",
  "Ducati",
  "Harley-Davidson",
  "Honda",
  "Husqvarna",
  "Kawasaki",
  "KTM",
  "Royal Enfield",
  "Shineray",
  "Suzuki",
  "Triumph",
  "Yamaha",
];

const CAR_CATEGORIES = [
  "SUV",
  "Sedan",
  "Hatch",
  "Pickup",
  "Esportivo",
  "Minivan",
  "Conversível",
  "Utilitário",
];

const MOTO_STYLES = [
  "Street",
  "Sport",
  "Custom",
  "Trail",
  "Scooter",
  "Naked",
  "Touring",
  "Adventure",
];

const CYLINDER_CAPACITIES = [
  "150cc",
  "160cc",
  "250cc",
  "300cc",
  "500cc",
  "600cc",
  "750cc",
  "800cc",
  "900cc",
  "1000cc",
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 30 }, (_, i) => String(currentYear - i));

const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Ordenar por" },
  { value: "price:asc", label: "Menor preço" },
  { value: "price:desc", label: "Maior preço" },
  { value: "yearModel:desc", label: "Ano mais novo" },
  { value: "yearModel:asc", label: "Ano mais velho" },
  { value: "mileage:asc", label: "Menor km" },
];

/* ------------------------------------------------------------------ */
/*  Select field                                                       */
/* ------------------------------------------------------------------ */
function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="
            w-full bg-zinc-800/60 border border-zinc-700/60
            rounded-lg text-sm text-white
            py-2.5 pl-3 pr-8 appearance-none
            focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500/50
            cursor-pointer transition-all
          "
        >
          <option value="">{placeholder || "Todos"}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={14}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
        />
      </div>
    </div>
  );
}

function formatCurrencyBRLFromDigits(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  return `R$ ${new Intl.NumberFormat("pt-BR").format(Number(digits))}`;
}

function CurrencyField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
        {label}
      </label>
      <input
        type="text"
        inputMode="numeric"
        value={formatCurrencyBRLFromDigits(value)}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
        placeholder={placeholder || "R$ 0"}
        className="
          w-full bg-zinc-800/60 border border-zinc-700/60
          rounded-lg text-sm text-white
          py-2.5 px-3
          placeholder:text-zinc-500
          focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500/50
          transition-all
        "
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
export function VehicleFilters<T extends Record<string, string>>({
  filters,
  onFilterChange,
  type,
  totalResults,
  availableCarBrands,
  availableCarModels,
  availableCarYears,
  availableCarCategories,
  availableMotorcycleBrands,
  availableMotorcycleModels,
  availableMotorcycleYears,
  availableMotorcycleStyles,
  availableMotorcycleCylinderCapacities,
}: VehicleFiltersProps<T>) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchDraft, setSearchDraft] = useState(filters.search || "");
  const searchRef = useRef<HTMLInputElement>(null);

  /* --- Filter helpers --- */
  const updateFilter = useCallback(
    (key: string, value: string) => {
      onFilterChange({ ...filters, [key]: value } as T);
    },
    [filters, onFilterChange],
  );

  const resetFilters = useCallback(() => {
    const empty = Object.fromEntries(
      Object.keys(filters).map((k) => {
        if (k === "sortBy") return [k, "createdAt"];
        if (k === "sortOrder") return [k, "desc"];
        return [k, ""];
      }),
    ) as T;
    setSearchDraft("");
    onFilterChange(empty);
  }, [filters, onFilterChange]);

  const hasActiveFilters = Object.entries(filters).some(
    ([key, value]) => value !== "" && key !== "sortBy" && key !== "sortOrder",
  );

  const clearSearch = useCallback(() => {
    setSearchDraft("");
    if (filters.search) {
      updateFilter("search", "");
    }
    searchRef.current?.focus();
  }, [filters.search, updateFilter]);

  const sortValue = `${filters.sortBy || "createdAt"}:${filters.sortOrder || "desc"}`;
  const brands =
    type === "car"
      ? availableCarBrands ?? []
      : (availableMotorcycleBrands ?? MOTORCYCLE_BRANDS);
  const years =
    type === "car"
      ? availableCarYears && availableCarYears.length > 0
        ? availableCarYears
        : YEARS
      : availableMotorcycleYears && availableMotorcycleYears.length > 0
        ? availableMotorcycleYears
        : YEARS;
  const carCategories =
    type === "car" ? (availableCarCategories ?? []) : CAR_CATEGORIES;
  const motorcycleStyles =
    availableMotorcycleStyles && availableMotorcycleStyles.length > 0
      ? availableMotorcycleStyles
      : MOTO_STYLES;
  const motorcycleCylinderCapacities =
    availableMotorcycleCylinderCapacities &&
    availableMotorcycleCylinderCapacities.length > 0
      ? availableMotorcycleCylinderCapacities
      : CYLINDER_CAPACITIES;
  const minYearNumber = Number(filters.yearMin || "0");
  const maxYearNumber = Number(filters.yearMax || "0");
  const yearMinOptions = years.filter((y) =>
    maxYearNumber > 0 ? Number(y) < maxYearNumber : true,
  );
  const yearMaxOptions = years.filter((y) =>
    minYearNumber > 0 ? Number(y) > minYearNumber : true,
  );

  return (
    <div className="space-y-3">
      {/* ═══════════ SEARCH BAR + TOGGLE ═══════════ */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
          />
          <input
            ref={searchRef}
            type="text"
            placeholder={
              type === "car"
                ? "Buscar por marca, modelo ou versão..."
                : "Buscar por marca ou modelo..."
            }
            value={searchDraft}
            onChange={(e) => {
              const nextRaw = e.target.value;
              const next = nextRaw.trim();
              setSearchDraft(nextRaw);
              if (next !== (filters.search || "")) {
                updateFilter("search", next);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                searchRef.current?.blur();
              }
            }}
            className="
              w-full bg-zinc-800/60 border border-zinc-700/60
              rounded-lg text-sm text-white
              py-2.5 pl-10 pr-10
              placeholder:text-zinc-500
              focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500/50
              transition-all
            "
          />
          {searchDraft && (
            <button
              type="button"
              aria-label="Limpar busca"
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white cursor-pointer transition-colors"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className={`
            flex items-center gap-1.5 px-4 py-2.5 rounded-lg border text-sm font-medium
            transition-all duration-200 cursor-pointer
            ${
              isExpanded || hasActiveFilters
                ? "bg-green-500/15 border-green-500/30 text-green-500"
                : "bg-zinc-800/60 border-zinc-700/60 text-zinc-300 hover:border-zinc-600"
            }
          `}
          aria-label="Filtros avançados"
        >
          <SlidersHorizontal size={16} />
          <span className="hidden sm:inline">Filtros</span>
          {hasActiveFilters && (
            <span className="bg-green-500 text-black text-[10px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center">
              !
            </span>
          )}
        </button>
      </div>

      {/* ═══════════ SORT + RESULTS COUNT ═══════════ */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl font-semibold text-green-500 leading-none tabular-nums">
            {totalResults}
          </span>
          <div className="flex flex-col">
            <span className="text-xs text-zinc-400 leading-tight">
              {type === "car"
                ? totalResults === 1
                  ? "carro"
                  : "carros"
                : totalResults === 1
                  ? "moto"
                  : "motos"}
            </span>
            <span className="text-[11px] text-zinc-600 leading-tight">
              encontrado{totalResults !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="
                flex items-center gap-1.5 text-xs font-medium
                text-red-400 bg-red-500/10 border border-red-500/20
                px-3 py-1.5 rounded-lg
                hover:bg-red-500/20
                cursor-pointer transition-all
              "
            >
              <RotateCcw size={13} />
              Limpar filtros
            </button>
          )}

          <div className="relative flex items-center gap-1.5 bg-zinc-800/60 border border-zinc-700/60 rounded-lg px-3 py-1.5">
            <SlidersHorizontal
              size={14}
              className="text-zinc-500 flex-shrink-0"
            />
            <select
              value={sortValue}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split(":");
                onFilterChange({ ...filters, sortBy, sortOrder } as T);
              }}
              className="bg-transparent border-none text-xs font-medium text-zinc-200 appearance-none focus:outline-none cursor-pointer pr-4"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={12}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-600 pointer-events-none"
            />
          </div>
        </div>
      </div>

      {/* ═══════════ EXPANDED FILTERS ═══════════ */}
      {isExpanded && (
        <div className="bg-zinc-900/80 backdrop-blur-sm border border-zinc-800/60 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {/* Brand */}
            <SelectField
              label="Marca"
              value={filters.brand || ""}
              onChange={(v) => {
                updateFilter("brand", v);
                if (filters.model) updateFilter("model", "");
              }}
              options={brands.map((b) => ({ value: b, label: b }))}
              placeholder="Todas as marcas"
            />

            {/* Model (text input — commits on blur/Enter) */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                Modelo
              </label>
              {type === "car" || type === "motorcycle" ? (
                <div className="relative">
                  <select
                    value={filters.model || ""}
                    onChange={(e) => updateFilter("model", e.target.value)}
                    disabled={!filters.brand}
                    className="
                      w-full bg-zinc-800/60 border border-zinc-700/60
                      rounded-lg text-sm text-white
                      py-2.5 pl-3 pr-8 appearance-none
                      focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500/50
                      cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed
                    "
                  >
                    <option value="">
                      {filters.brand
                        ? "Todos os modelos"
                        : "Selecione a marca primeiro"}
                    </option>
                    {(
                      type === "car"
                        ? (availableCarModels ?? [])
                        : (availableMotorcycleModels ?? [])
                    ).map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
                  />
                </div>
              ) : (
                <input
                  type="text"
                  value={filters.model || ""}
                  onChange={(e) => {
                    /* Only update local display, actual filter on blur */
                    onFilterChange({ ...filters, model: e.target.value } as T);
                  }}
                  placeholder="Ex: Civic, CB 300..."
                  className="
                    w-full bg-zinc-800/60 border border-zinc-700/60
                    rounded-lg text-sm text-white
                    py-2.5 px-3
                    placeholder:text-zinc-500
                    focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500/50
                    transition-all
                  "
                />
              )}
            </div>

            {/* Year range */}
            <SelectField
              label="Ano mínimo"
              value={filters.yearMin || ""}
              onChange={(v) => {
                updateFilter("yearMin", v);
                if (filters.yearMax && Number(v) >= Number(filters.yearMax)) {
                  updateFilter("yearMax", "");
                }
              }}
              options={yearMinOptions.map((y) => ({ value: y, label: y }))}
              placeholder="De"
            />
            <SelectField
              label="Ano máximo"
              value={filters.yearMax || ""}
              onChange={(v) => {
                updateFilter("yearMax", v);
                if (filters.yearMin && Number(v) <= Number(filters.yearMin)) {
                  updateFilter("yearMin", "");
                }
              }}
              options={yearMaxOptions.map((y) => ({ value: y, label: y }))}
              placeholder="Até"
            />

            {/* Price range */}
            <CurrencyField
              label="Preço mínimo"
              value={filters.priceMin || ""}
              onChange={(v) => updateFilter("priceMin", v)}
              placeholder="R$ 0"
            />
            <CurrencyField
              label="Preço máximo"
              value={filters.priceMax || ""}
              onChange={(v) => updateFilter("priceMax", v)}
              placeholder="R$ 0"
            />

            {/* Car-specific */}
            {type === "car" && (
              <>
                <SelectField
                  label="Categoria"
                  value={(filters as Record<string, string>).category || ""}
                  onChange={(v) => updateFilter("category", v)}
                  options={carCategories.map((c) => ({
                    value: c,
                    label: c,
                  }))}
                />
              </>
            )}

            {/* Motorcycle-specific */}
            {type === "motorcycle" && (
              <>
                <SelectField
                  label="Estilo"
                  value={(filters as Record<string, string>).style || ""}
                  onChange={(v) => updateFilter("style", v)}
                  options={motorcycleStyles.map((s) => ({
                    value: s,
                    label: s,
                  }))}
                />
                <SelectField
                  label="Cilindrada"
                  value={
                    (filters as Record<string, string>).cylinderCapacity || ""
                  }
                  onChange={(v) => updateFilter("cylinderCapacity", v)}
                  options={motorcycleCylinderCapacities.map((c) => ({
                    value: c,
                    label: c,
                  }))}
                />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
