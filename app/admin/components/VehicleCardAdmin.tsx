"use client";

import { Vehicle } from "../../../types/vehicle";
import { Edit, Trash2, Eye, EyeOff, Star, Car } from "lucide-react";

interface VehicleCardAdminProps {
  vehicle: Vehicle;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string, active: boolean) => void;
}

export default function VehicleCardAdmin({
  vehicle,
  onEdit,
  onDelete,
  onToggleActive,
}: VehicleCardAdminProps) {
  const hasImage = vehicle.images?.length > 0 && vehicle.images[0];
  const mainImage = hasImage ? vehicle.images[0] : null;
  const displayTitle =
    vehicle.name?.trim() ||
    `${vehicle.brand} ${vehicle.model}`.trim();
  const showVersionLine = !vehicle.name?.trim() && vehicle.version;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onEdit(vehicle.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onEdit(vehicle.id);
        }
      }}
      className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl overflow-hidden hover:border-green-500/50 transition-all duration-300 group cursor-pointer"
    >
      {/* Imagem 4:3, inteira visível (sem corte) */}
      <div className="relative aspect-[4/3] w-full bg-gray-800 overflow-hidden">
        {mainImage ? (
          <img
            src={mainImage}
            alt={displayTitle}
            className="h-full w-full object-contain object-center transition-opacity duration-300 group-hover:opacity-95"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-gray-500">
            <Car className="h-14 w-14" strokeWidth={1.2} />
            <span className="text-sm">Sem imagem</span>
          </div>
        )}
        
        {/* Status Badges */}
        <div className="absolute top-3 right-3 flex gap-2">
          {vehicle.featured && (
            <span className="bg-yellow-500/90 backdrop-blur-sm text-black text-xs font-bold px-2 py-1 rounded flex items-center gap-1">
              <Star size={12} fill="currentColor" />
              Destaque
            </span>
          )}
          <span
            className={`backdrop-blur-sm text-xs font-bold px-2 py-1 rounded ${
              vehicle.active
                ? "bg-green-500/90 text-white"
                : "bg-gray-500/90 text-white"
            }`}
          >
            {vehicle.active ? "Ativo" : "Inativo"}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title */}
        <h3 className="text-lg font-bold text-white mb-1 truncate">
          {displayTitle}
        </h3>
        {showVersionLine && (
          <p className="text-sm text-gray-400 mb-2 truncate">{vehicle.version}</p>
        )}

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-2 mb-4 text-sm">
          <div className="bg-gray-800/50 px-2 py-1 rounded">
            <span className="text-gray-400">Ano:</span>{" "}
            <span className="text-white font-medium">
              {vehicle.yearManufacture}/{vehicle.yearModel}
            </span>
          </div>
          <div className="bg-gray-800/50 px-2 py-1 rounded">
            <span className="text-gray-400">KM:</span>{" "}
            <span className="text-white font-medium">
              {vehicle.mileage != null ? vehicle.mileage.toLocaleString("pt-BR") : "—"}
            </span>
          </div>
          <div className="bg-gray-800/50 px-2 py-1 rounded col-span-2">
            <span className="text-gray-400">Preço:</span>{" "}
            <span className="text-green-500 font-bold">
              R$ {vehicle.price.toLocaleString("pt-BR")}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => onToggleActive(vehicle.id, !vehicle.active)}
            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-medium transition-all ${
              vehicle.active
                ? "bg-gray-700/50 hover:bg-gray-700 text-gray-300"
                : "bg-green-500/20 hover:bg-green-500/30 text-green-500 border border-green-500/30"
            }`}
            title={vehicle.active ? "Desativar" : "Ativar"}
          >
            {vehicle.active ? <EyeOff size={16} /> : <Eye size={16} />}
            <span className="hidden sm:inline">
              {vehicle.active ? "Ocultar" : "Publicar"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onEdit(vehicle.id)}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg font-medium transition-all border border-blue-500/30"
            title="Editar"
          >
            <Edit size={16} />
            <span className="hidden sm:inline">Editar</span>
          </button>

          <button
            type="button"
            onClick={() => onDelete(vehicle.id)}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg font-medium transition-all border border-red-500/30"
            title="Excluir"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
