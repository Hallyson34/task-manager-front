"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bike, Motorbike, Plus, Search } from "lucide-react";
import Link from "next/link";
import VehicleCardAdmin from "@/app/admin/components/VehicleCardAdmin";
import { Motorcycle } from "@/types/vehicle";

export default function MotorcyclesListPage() {
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [filteredMotorcycles, setFilteredMotorcycles] = useState<Motorcycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterActive, setFilterActive] = useState<"all" | "active" | "inactive">("active");
  const router = useRouter();

  useEffect(() => {
    loadMotorcycles();
  }, []);

  useEffect(() => {
    filterMotorcycles();
  }, [motorcycles, searchTerm, filterActive]);

  const loadMotorcycles = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/motorcycles?limit=100");
      const data = await response.json();
      const list = Array.isArray(data) ? data : (data?.data ?? []);
      setMotorcycles(list);
    } catch (error) {
      console.error("Erro ao carregar motos:", error);
      alert("Erro ao carregar motos");
    } finally {
      setLoading(false);
    }
  };

  const filterMotorcycles = () => {
    const list = Array.isArray(motorcycles) ? motorcycles : [];
    let filtered = [...list];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (moto) =>
          moto.brand.toLowerCase().includes(term) ||
          moto.model.toLowerCase().includes(term) ||
          moto.version?.toLowerCase().includes(term)
      );
    }

    if (filterActive === "active") {
      filtered = filtered.filter((moto) => moto.active);
    } else if (filterActive === "inactive") {
      filtered = filtered.filter((moto) => !moto.active);
    }

    setFilteredMotorcycles(filtered);
  };

  const handleEdit = (id: string) => {
    router.push(`/admin/motorcycles/edit/${id}`);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta moto?")) return;

    try {
      const response = await fetch(
        `/api/motorcycles/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );

      if (response.ok) {
        loadMotorcycles();
      } else {
        const err = await response.json().catch(() => ({}));
        alert(
          typeof err?.error === "string"
            ? err.error
            : "Erro ao excluir moto",
        );
      }
    } catch (error) {
      console.error("Erro ao excluir moto:", error);
      alert("Erro ao excluir moto");
    }
  };

  const handleToggleActive = async (id: string, active: boolean) => {
    try {
      const response = await fetch("/api/motorcycles", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, active }),
      });

      if (response.ok) {
        loadMotorcycles();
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
          <p className="text-gray-400">Carregando motos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Motos
          </h1>
          <p className="text-gray-400">
            {filteredMotorcycles.length} {filteredMotorcycles.length === 1 ? "moto" : "motos"}{" "}
            {filterActive !== "all" && `(${filterActive === "active" ? "ativas" : "inativas"})`}
          </p>
        </div>
        <Link
          href="/admin/motorcycles/new"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg shadow-green-500/30"
        >
          <Plus size={20} />
          <span>Adicionar Moto</span>
        </Link>
      </div>

      <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
            <input
              type="text"
              placeholder="Buscar por marca, modelo ou versãoaaa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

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

      {filteredMotorcycles.length === 0 ? (
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-12 text-center">
          <Motorbike className="h-16 w-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">
            Nenhuma moto encontrada
          </h3>
          <p className="text-gray-400 mb-6">
            {searchTerm || filterActive !== "all"
              ? "Tente ajustar os filtros de busca"
              : "Comece adicionando sua primeira moto"}
          </p>
          {!searchTerm && filterActive !== "inactive" && (
            <Link
              href="/admin/motorcycles/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all"
            >
              <Plus size={20} />
              Adicionar Moto
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredMotorcycles.map((motorcycle) => (
            <VehicleCardAdmin
              key={motorcycle.id}
              vehicle={motorcycle}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggleActive={handleToggleActive}
            />
          ))}
        </div>
      )}
    </div>
  );
}
