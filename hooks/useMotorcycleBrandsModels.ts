"use client";

import { useState, useEffect, useCallback } from "react";
import {
  modelMotorcycles as staticModelMotorcycles,
  type ModelMotorcyclesData,
} from "@/data";

export type { ModelMotorcyclesData };

export interface UseMotorcycleBrandsModelsResult {
  brands: string[];
  modelMotorcycles: ModelMotorcyclesData;
  loading: boolean;
  error: string | null;
  addBrand: (name: string) => Promise<boolean>;
  addModel: (
    brand: string,
    name: string,
    style: string,
    cylinderCapacity: number
  ) => Promise<boolean>;
  getStyle: (brand: string, model: string) => string | undefined;
  getCylinderCapacity: (brand: string, model: string) => number | undefined;
  refetch: () => Promise<void>;
}

export function useMotorcycleBrandsModels(): UseMotorcycleBrandsModelsResult {
  const [modelMotorcycles, setModelMotorcycles] =
    useState<ModelMotorcyclesData>(staticModelMotorcycles);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchModels = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/motorcycles/models");
      if (!res.ok) throw new Error("Falha ao carregar");
      const data = (await res.json()) as ModelMotorcyclesData;
      setModelMotorcycles(data);
    } catch {
      setModelMotorcycles(staticModelMotorcycles);
      setError("Usando lista padrão. Alterações não serão salvas no arquivo.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchModels();
  }, [fetchModels]);

  const addBrand = useCallback(async (name: string): Promise<boolean> => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    try {
      const res = await fetch("/api/motorcycles/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "brand", name: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error ?? "Erro ao adicionar marca");
        return false;
      }
      setModelMotorcycles(data);
      return true;
    } catch (e) {
      console.error(e);
      alert("Erro ao adicionar marca");
      return false;
    }
  }, []);

  const addModel = useCallback(
    async (
      brand: string,
      name: string,
      style: string,
      cylinderCapacity: number
    ): Promise<boolean> => {
      const trimmedName = name.trim();
      const trimmedBrand = brand.trim();
      const trimmedStyle = style.trim();
      if (!trimmedBrand || !trimmedName || !trimmedStyle) return false;
      if (
        !Number.isFinite(cylinderCapacity) ||
        cylinderCapacity <= 0
      )
        return false;
      try {
        const res = await fetch("/api/motorcycles/models", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "model",
            brand: trimmedBrand,
            name: trimmedName,
            style: trimmedStyle,
            cylinderCapacity,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          alert(data.error ?? "Erro ao adicionar modelo");
          return false;
        }
        setModelMotorcycles(data);
        return true;
      } catch (e) {
        console.error(e);
        alert("Erro ao adicionar modelo");
        return false;
      }
    },
    []
  );

  const getStyle = useCallback(
    (brand: string, model: string): string | undefined =>
      modelMotorcycles[brand]?.[model]?.style,
    [modelMotorcycles]
  );

  const getCylinderCapacity = useCallback(
    (brand: string, model: string): number | undefined =>
      modelMotorcycles[brand]?.[model]?.cc,
    [modelMotorcycles]
  );

  const brands = Object.keys(modelMotorcycles).sort();

  return {
    brands,
    modelMotorcycles,
    loading,
    error,
    addBrand,
    addModel,
    getStyle,
    getCylinderCapacity,
    refetch: fetchModels,
  };
}
