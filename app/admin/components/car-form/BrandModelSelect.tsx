"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { SearchableSelect } from "@/app/components/ui/SearchableSelect";
import { Input } from "@/app/components/ui/Input";
import { Label } from "@/app/components/ui/Label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/Select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/Dialog";
import { useCarBrandsModels } from "@/hooks/useCarBrandsModels";

const CAR_CATEGORIES = [
  "Sedã",
  "Hatch",
  "SUV",
  "Pickup",
  "Van",
  "Conversível",
  "Cupê",
] as const;

export interface BrandModelSelectProps {
  brand: string;
  model: string;
  onBrandChange: (brand: string) => void;
  onModelChange: (model: string) => void;
  /** Chamado quando o modelo selecionado tem categoria definida no JSON (preenchimento automático) */
  onCategorySuggest?: (category: string) => void;
}

export function BrandModelSelect({
  brand,
  model,
  onBrandChange,
  onModelChange,
  onCategorySuggest,
}: BrandModelSelectProps) {
  const { brands, modelCars, loading, addBrand, addModel, getCategory } =
    useCarBrandsModels();
  const [addBrandOpen, setAddBrandOpen] = useState(false);
  const [addModelOpen, setAddModelOpen] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");
  const [newModelName, setNewModelName] = useState("");
  const [newModelCategory, setNewModelCategory] = useState<string>("Sedã");
  const [adding, setAdding] = useState(false);

  const brandsList =
    brand && !brands.includes(brand) ? [brand, ...brands] : brands;
  const modelsForBrand = brand ? Object.keys(modelCars[brand] ?? {}) : [];
  const modelsList =
    model && !modelsForBrand.includes(model)
      ? [model, ...modelsForBrand]
      : modelsForBrand;

  const handleModelSelect = (value: string) => {
    onModelChange(value);
    const suggested = getCategory(brand, value);
    if (suggested && onCategorySuggest) onCategorySuggest(suggested);
  };

  const handleConfirmAddBrand = async () => {
    const name = newBrandName.trim();
    if (!name) return;
    setAdding(true);
    const ok = await addBrand(name);
    setAdding(false);
    if (ok) {
      onBrandChange(name);
      onModelChange("");
      setNewBrandName("");
      setAddBrandOpen(false);
    }
  };

  const handleConfirmAddModel = async () => {
    const name = newModelName.trim();
    if (!name || !brand) return;
    setAdding(true);
    const ok = await addModel(brand, name, newModelCategory);
    setAdding(false);
    if (ok) {
      onModelChange(name);
      if (onCategorySuggest) onCategorySuggest(newModelCategory);
      setNewModelName("");
      setNewModelCategory("Sedã");
      setAddModelOpen(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="h-10 bg-gray-800/50 rounded-lg animate-pulse" />
        <div className="h-10 bg-gray-800/50 rounded-lg animate-pulse" />
      </>
    );
  }

  return (
    <>
      <div>
          <Label className="mb-2 block">
            <span className="font-semibold">Marca *</span>
          </Label>
          <div className="flex gap-2">
            <SearchableSelect
              value={brand}
              onValueChange={(value) => {
                onBrandChange(value);
                onModelChange("");
              }}
              options={brandsList}
              placeholder="Digite para buscar a marca..."
              required
              className="flex-1"
            />
            <button
              type="button"
              onClick={() => setAddBrandOpen(true)}
              className="p-2 shrink-0 rounded-lg border border-gray-600 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
              title="Adicionar marca"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
      </div>

      <div>
          <Label className="mb-2 block">
            <span className="font-semibold">Modelo *</span>
          </Label>
          <div className="flex gap-2">
            <SearchableSelect
              value={model}
              onValueChange={handleModelSelect}
              options={modelsList}
              placeholder={
                brand
                  ? "Digite para buscar o modelo..."
                  : "Selecione a marca primeiro"
              }
              disabled={!brand}
              required
              className="flex-1"
            />
            <button
              type="button"
              onClick={() => setAddModelOpen(true)}
              disabled={!brand}
              className="p-2 shrink-0 rounded-lg border border-gray-600 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Adicionar modelo"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
      </div>

      <Dialog open={addBrandOpen} onOpenChange={setAddBrandOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar marca</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <Label className="mb-2 block">Nome da marca</Label>
            <Input
              value={newBrandName}
              onChange={(e) => setNewBrandName(e.target.value)}
              placeholder="Ex: Toyota"
              onKeyDown={(e) => e.key === "Enter" && handleConfirmAddBrand()}
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <button
              type="button"
              onClick={() => setAddBrandOpen(false)}
              className="px-4 py-2 rounded-lg border border-gray-600 bg-gray-700/50 text-gray-200 hover:bg-gray-700 hover:text-white transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmAddBrand}
              disabled={!newBrandName.trim() || adding}
              className="px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 disabled:opacity-50 transition-colors"
            >
              {adding ? "Salvando..." : "Confirmar"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={addModelOpen} onOpenChange={setAddModelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar modelo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="mb-2 block">Nome do modelo</Label>
              <Input
                value={newModelName}
                onChange={(e) => setNewModelName(e.target.value)}
                placeholder="Ex: Corolla"
                onKeyDown={(e) => e.key === "Enter" && handleConfirmAddModel()}
              />
            </div>
            <div>
              <Label className="mb-2 block">Categoria *</Label>
              <Select
                value={newModelCategory}
                onValueChange={setNewModelCategory}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CAR_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <button
              type="button"
              onClick={() => setAddModelOpen(false)}
              className="px-4 py-2 rounded-lg border border-gray-600 bg-gray-700/50 text-gray-200 hover:bg-gray-700 hover:text-white transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmAddModel}
              disabled={!newModelName.trim() || adding}
              className="px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 disabled:opacity-50 transition-colors"
            >
              {adding ? "Salvando..." : "Confirmar"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
