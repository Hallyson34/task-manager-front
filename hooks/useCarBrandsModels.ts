"use client";

import { useState, useEffect, useCallback } from "react";
import { modelCars as staticModelCars } from "@/data";

/** Marca -> { Modelo -> Categoria } */
export type ModelCarsData = Record<string, Record<string, string>>;

export interface UseCarBrandsModelsResult {
  brands: string[];
  modelCars: ModelCarsData;
  loading: boolean;
  error: string | null;
  addBrand: (name: string) => Promise<boolean>;
  addModel: (brand: string, name: string, category: string) => Promise<boolean>;
  getCategory: (brand: string, model: string) => string | undefined;
  refetch: () => Promise<void>;
}

export function useCarBrandsModels(): UseCarBrandsModelsResult {
  const [modelCars, setModelCars] = useState<ModelCarsData>(staticModelCars);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchModels = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/cars/models");
      if (!res.ok) throw new Error("Falha ao carregar");
      const data = (await res.json()) as ModelCarsData;
      setModelCars(data);
    } catch {
      setModelCars(staticModelCars);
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
      const res = await fetch("/api/cars/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "brand", name: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error ?? "Erro ao adicionar marca");
        return false;
      }
      setModelCars(data);
      return true;
    } catch (e) {
      console.error(e);
      alert("Erro ao adicionar marca");
      return false;
    }
  }, []);

  const addModel = useCallback(
    async (brand: string, name: string, category: string): Promise<boolean> => {
      const trimmedName = name.trim();
      const trimmedBrand = brand.trim();
      const trimmedCategory = category.trim();
      if (!trimmedBrand || !trimmedName || !trimmedCategory) return false;
      try {
        const res = await fetch("/api/cars/models", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "model",
            brand: trimmedBrand,
            name: trimmedName,
            category: trimmedCategory,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          alert(data.error ?? "Erro ao adicionar modelo");
          return false;
        }
        setModelCars(data);
        return true;
      } catch (e) {
        console.error(e);
        alert("Erro ao adicionar modelo");
        return false;
      }
    },
    []
  );

  const getCategory = useCallback(
    (brand: string, model: string): string | undefined =>
      modelCars[brand]?.[model],
    [modelCars]
  );

  const brands = Object.keys(modelCars).sort();

  return {
    brands,
    modelCars,
    loading,
    error,
    addBrand,
    addModel,
    getCategory,
    refetch: fetchModels,
  };
}
