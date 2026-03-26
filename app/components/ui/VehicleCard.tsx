"use client";

import { Car, Motorcycle } from "../../../types";
import Button from "./Button";

interface VehicleCardProps {
  vehicle: Car | Motorcycle;
  type: "car" | "motorcycle";
  onContact: () => void;
  index?: number;
}

function isCar(vehicle: Car | Motorcycle): vehicle is Car {
  return "transmission" in vehicle;
}

export default function VehicleCard({
  vehicle,
  type,
  onContact,
  index = 0,
}: VehicleCardProps) {
  const heightClass = type === "car" ? "h-64" : "h-72";
  const bgClass =
    type === "car" ? "bg-gray-900" : "bg-gradient-to-br from-gray-900 to-black";

  return (
    <div
      className={`group ${bgClass} rounded-2xl overflow-hidden border border-gray-800 hover:border-green-500 transition-all duration-500 hover:shadow-2xl hover:shadow-green-500/30 transform hover:-translate-y-2 animate-fade-in`}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className={`relative overflow-hidden ${heightClass}`}>
        <img
          src={vehicle.image}
          alt={vehicle.model}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      </div>
      <div className="p-6">
        <h3 className="text-2xl font-bold mb-2 group-hover:text-green-500 transition">
          {vehicle.model}
        </h3>
        <p className="text-gray-400 mb-4">
          {vehicle.year}
          {isCar(vehicle) && ` | ${vehicle.transmission}`}
        </p>
        <div className="flex items-center justify-between mb-4">
          <span className="text-3xl font-bold text-green-500">
            {vehicle.price}
          </span>
        </div>
        <Button onClick={onContact} fullWidth>
          {type === "car" ? "Ver Detalhes e Fotos" : "Ver Detalhes"}
        </Button>
      </div>
    </div>
  );
}
