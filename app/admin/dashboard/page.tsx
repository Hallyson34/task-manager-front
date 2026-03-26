"use client";

import { useEffect, useState } from "react";
import { Car, Motorbike, TrendingUp, Eye } from "lucide-react";
import Link from "next/link";

interface Stats {
  totalCars: number;
  totalMotorcycles: number;
  activeCars: number;
  activeMotorcycles: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalCars: 0,
    totalMotorcycles: 0,
    activeCars: 0,
    activeMotorcycles: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [carsRes, motorcyclesRes] = await Promise.all([
        fetch("/api/cars"),
        fetch("/api/motorcycles"),
      ]);

      const carsJson = await carsRes.json();
      const motorcyclesJson = await motorcyclesRes.json();

      const cars = Array.isArray(carsJson) ? carsJson : (carsJson?.data ?? []);
      const motorcycles = Array.isArray(motorcyclesJson)
        ? motorcyclesJson
        : (motorcyclesJson?.data ?? []);

      setStats({
        totalCars: cars.length,
        totalMotorcycles: motorcycles.length,
        activeCars: cars.filter((c: any) => c.active).length,
        activeMotorcycles: motorcycles.filter((m: any) => m.active).length,
      });
    } catch (error) {
      console.error("Erro ao carregar estatísticas:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Total de Carros",
      value: stats.totalCars,
      icon: Car,
      color: "from-blue-500 to-blue-600",
      href: "/admin/cars",
    },
    {
      title: "Carros Ativos",
      value: stats.activeCars,
      icon: Eye,
      color: "from-green-500 to-emerald-600",
      href: "/admin/cars",
    },
    {
      title: "Total de Motos",
      value: stats.totalMotorcycles,
      icon: Motorbike,
      color: "from-purple-500 to-purple-600",
      href: "/admin/motorcycles",
    },
    {
      title: "Motos Ativas",
      value: stats.activeMotorcycles,
      icon: Eye,
      color: "from-orange-500 to-orange-600",
      href: "/admin/motorcycles",
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          Dashboard
        </h1>
        <p className="text-gray-400 text-lg">
          Visão geral do seu estoque de veículos
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {statCards.map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className="group bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6 hover:border-green-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/10"
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className={`p-3 rounded-lg bg-gradient-to-r ${card.color} shadow-lg`}
              >
                <card.icon className="h-6 w-6 text-white" />
              </div>
              <TrendingUp className="h-5 w-5 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <h3 className="text-gray-400 text-sm font-medium mb-1">
              {card.title}
            </h3>
            <p className="text-3xl font-bold text-white">{card.value}</p>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6 md:p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Ações Rápidas</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/admin/cars/new"
            className="flex items-center gap-4 p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-lg hover:border-green-500 transition-all group"
          >
            <div className="p-3 bg-green-500/20 rounded-lg group-hover:bg-green-500/30 transition-colors">
              <Car className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Adicionar Carro</h3>
              <p className="text-sm text-gray-400">Cadastrar novo veículo</p>
            </div>
          </Link>

          <Link
            href="/admin/motorcycles/new"
            className="flex items-center gap-4 p-4 bg-gradient-to-r from-purple-500/10 to-purple-600/10 border border-purple-500/30 rounded-lg hover:border-purple-500 transition-all group"
          >
            <div className="p-3 bg-purple-500/20 rounded-lg group-hover:bg-purple-500/30 transition-colors">
              <Motorbike className="h-6 w-6 text-purple-500" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Adicionar Moto</h3>
              <p className="text-sm text-gray-400">Cadastrar nova moto</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
