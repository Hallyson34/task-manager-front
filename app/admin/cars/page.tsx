"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Car as CarIcon, Plus, Search, Filter } from "lucide-react";
import Link from "next/link";
import VehicleCardAdmin from "@/app/admin/components/VehicleCardAdmin";
import type { Vehicle } from "@/types/vehicle";
import { Car } from "@prisma/client";

export default function CarsListPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [filteredCars, setFilteredCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterActive, setFilterActive] = useState<"all" | "active" | "inactive">("active");
  const router = useRouter();

  useEffect(() => {
    loadCars();
  }, []);

  useEffect(() => {
    filterCars();
  }, [cars, searchTerm, filterActive]);

  const loadCars = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/cars?limit=100");
      const data = await response.json();
      const list = Array.isArray(data) ? data : (data?.data ?? []);
      setCars(list);
    } catch (error) {
      console.error("Erro ao carregar carros:", error);
      alert("Erro ao carregar carros");
    } finally {
      setLoading(false);
    }
  };

  const filterCars = () => {
    const list = Array.isArray(cars) ? cars : [];
    let filtered = [...list];

    // Filtro de busca
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (car) =>
          car.name?.toLowerCase().includes(term) ||
          car.brand.toLowerCase().includes(term) ||
          car.model.toLowerCase().includes(term) ||
          car.version?.toLowerCase().includes(term)
      );
    }

    // Filtro de status
    if (filterActive === "active") {
      filtered = filtered.filter((car) => car.active);
    } else if (filterActive === "inactive") {
      filtered = filtered.filter((car) => !car.active);
    }

    setFilteredCars(filtered);
  };

  const handleEdit = (id: string) => {
    router.push(`/admin/cars/edit/${id}`);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este carro?")) return;

    try {
      const response = await fetch(
        `/api/cars/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );

      if (response.ok) {
        loadCars();
      } else {
        const err = await response.json().catch(() => ({}));
        alert(
          typeof err?.error === "string"
            ? err.error
            : "Erro ao excluir carro",
        );
      }
    } catch (error) {
      console.error("Erro ao excluir carro:", error);
      alert("Erro ao excluir carro");
    }
  };

  const handleToggleActive = async (id: string, active: boolean) => {
    try {
      const response = await fetch(`/api/cars/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ active }),
      });

      if (response.ok) {
        loadCars();
      } else {
        alert("Erro ao atualizar status");
      }
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      alert("Erro ao atualizar status");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando carros...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Carros
          </h1>
          <p className="text-gray-400">
            {filteredCars.length} {filteredCars.length === 1 ? "carro" : "carros"}{" "}
            {filterActive !== "all" && `(${filterActive === "active" ? "ativos" : "inativos"})`}
          </p>
        </div>
        <Link
          href="/admin/cars/new"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg shadow-green-500/30"
        >
          <Plus size={20} />
          <span>Adicionar Carro</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
            <input
              type="text"
              placeholder="Buscar por marca, modelo ou versão..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilterActive("all")}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filterActive === "all"
                  ? "bg-green-500 text-white"
                  : "bg-gray-800/50 text-gray-400 hover:text-white"
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setFilterActive("active")}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filterActive === "active"
                  ? "bg-green-500 text-white"
                  : "bg-gray-800/50 text-gray-400 hover:text-white"
              }`}
            >
              Ativos
            </button>
            <button
              onClick={() => setFilterActive("inactive")}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filterActive === "inactive"
                  ? "bg-green-500 text-white"
                  : "bg-gray-800/50 text-gray-400 hover:text-white"
              }`}
            >
              Inativos
            </button>
          </div>
        </div>
      </div>

      {/* Cars Grid */}
      {filteredCars.length === 0 ? (
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-12 text-center">
          <CarIcon className="h-16 w-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">
            Nenhum carro encontrado
          </h3>
          <p className="text-gray-400 mb-6">
            {searchTerm || filterActive !== "all"
              ? "Tente ajustar os filtros de busca"
              : "Comece adicionando seu primeiro carro"}
          </p>
          {!searchTerm && filterActive !== "inactive" && (
            <Link
              href="/admin/cars/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all"
            >
              <Plus size={20} />
              Adicionar Carro
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCars.map((car) => {
            const vehicle = {
              ...car,
              type: "car" as const,
              price: Number(car.price),
              name: car.name ?? undefined,
              version: car.version ?? undefined,
              engineSize: car.engineSize ?? undefined,
              observations: car.observations ?? undefined,
              highlights: car.highlights ?? undefined,
              licensePlateEnd: car.licensePlateEnd ?? undefined,
              createdAt: car.createdAt
                ? typeof car.createdAt === "string"
                  ? car.createdAt
                  : car.createdAt.toISOString()
                : "",
              updatedAt: car.updatedAt
                ? typeof car.updatedAt === "string"
                  ? car.updatedAt
                  : car.updatedAt.toISOString()
                : (typeof car.createdAt === "string" ? car.createdAt : car.createdAt?.toISOString?.() ?? ""),
              features: (Array.isArray(car.features) ? car.features : []) as unknown as Vehicle["features"],
            } as Vehicle;
            return (
              <VehicleCardAdmin
                key={car.id}
                vehicle={vehicle}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleActive={handleToggleActive}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
