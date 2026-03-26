"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { SearchableSelect } from "@/app/components/ui/SearchableSelect";
import { Input } from "@/app/components/ui/Input";
import { Label } from "@/app/components/ui/Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/Select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/Dialog";
import { useMotorcycleBrandsModels } from "@/hooks/useMotorcycleBrandsModels";

const MOTORCYCLE_STYLES = [
  { value: "Street", label: "Street" },
  { value: "Sport", label: "Sport" },
  { value: "Custom", label: "Custom" },
  { value: "Trail", label: "Trail/Adventure" },
  { value: "Touring", label: "Touring" },
  { value: "Scooter", label: "Scooter" },
  { value: "Naked", label: "Naked" },
] as const;

export interface MotorcycleBrandModelSelectProps {
  brand: string;
  model: string;
  style: string;
  cylinderCapacity: string;
  onBrandChange: (brand: string) => void;
  onModelChange: (model: string) => void;
  onStyleSuggest?: (style: string) => void;
  onCylinderCapacitySuggest?: (cylinderCapacity: string) => void;
}

export function MotorcycleBrandModelSelect({
  brand,
  model,
  style,
  cylinderCapacity,
  onBrandChange,
  onModelChange,
  onStyleSuggest,
  onCylinderCapacitySuggest,
}: MotorcycleBrandModelSelectProps) {
  const {
    brands,
    modelMotorcycles,
    loading,
    addBrand,
    addModel,
    getStyle,
    getCylinderCapacity,
  } = useMotorcycleBrandsModels();
  const [addBrandOpen, setAddBrandOpen] = useState(false);
  const [addModelOpen, setAddModelOpen] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");
  const [newModelName, setNewModelName] = useState("");
  const [newModelStyle, setNewModelStyle] = useState<string>("Street");
  const [newModelCc, setNewModelCc] = useState("");
  const [adding, setAdding] = useState(false);

  const brandsList =
    brand && !brands.includes(brand) ? [brand, ...brands] : brands;
  const modelsForBrand = brand ? Object.keys(modelMotorcycles[brand] ?? {}) : [];
  const modelsList =
    model && !modelsForBrand.includes(model)
      ? [model, ...modelsForBrand]
      : modelsForBrand;

  const handleBrandChange = (value: string) => {
    onBrandChange(value);
    onModelChange("");
    onStyleSuggest?.("");
    onCylinderCapacitySuggest?.("");
  };

  const handleModelSelect = (value: string) => {
    onModelChange(value);
    const suggestedStyle = getStyle(brand, value);
    const suggestedCc = getCylinderCapacity(brand, value);
    if (suggestedStyle != null && onStyleSuggest) onStyleSuggest(suggestedStyle);
    if (suggestedCc != null && onCylinderCapacitySuggest)
      onCylinderCapacitySuggest(String(suggestedCc));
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
      onStyleSuggest?.("");
      onCylinderCapacitySuggest?.("");
      setNewBrandName("");
      setAddBrandOpen(false);
    }
  };

  const handleConfirmAddModel = async () => {
    const name = newModelName.trim();
    const cc = newModelCc.trim() ? parseInt(newModelCc, 10) : 0;
    if (!name || !brand || !Number.isFinite(cc) || cc <= 0) return;
    setAdding(true);
    const ok = await addModel(brand, name, newModelStyle, cc);
    setAdding(false);
    if (ok) {
      onModelChange(name);
      onStyleSuggest?.(newModelStyle);
      onCylinderCapacitySuggest?.(String(cc));
      setNewModelName("");
      setNewModelStyle("Street");
      setNewModelCc("");
      setAddModelOpen(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="h-10 bg-gray-800/50 rounded-lg animate-pulse" />
        <div className="h-10 bg-gray-800/50 rounded-lg animate-pulse" />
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
            onValueChange={handleBrandChange}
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

      <div>
        <Label className="mb-2 block">Cilindradas</Label>
        <Input
          value={cylinderCapacity}
          onChange={(e) =>
            onCylinderCapacitySuggest?.(e.target.value.replace(/\D/g, ""))
          }
          placeholder="Ex: 160, 300"
          inputMode="numeric"
        />
      </div>

      <div>
        <Label className="mb-2 block">Estilo</Label>
        <Select
          value={style || undefined}
          onValueChange={(value) => onStyleSuggest?.(value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione..." />
          </SelectTrigger>
          <SelectContent>
            {MOTORCYCLE_STYLES.map(({ value: v, label }) => (
              <SelectItem key={v} value={v}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
              placeholder="Ex: Honda"
              onKeyDown={(e) =>
                e.key === "Enter" && handleConfirmAddBrand()
              }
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
                placeholder="Ex: CB 300"
                onKeyDown={(e) =>
                  e.key === "Enter" && handleConfirmAddModel()
                }
              />
            </div>
            <div>
              <Label className="mb-2 block">Estilo *</Label>
              <Select
                value={newModelStyle}
                onValueChange={setNewModelStyle}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MOTORCYCLE_STYLES.map(({ value: v, label }) => (
                    <SelectItem key={v} value={v}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-2 block">Cilindradas (cc) *</Label>
              <Input
                type="text"
                inputMode="numeric"
                value={newModelCc}
                onChange={(e) =>
                  setNewModelCc(e.target.value.replace(/\D/g, ""))
                }
                placeholder="Ex: 300"
              />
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
              disabled={
                !newModelName.trim() ||
                !newModelCc.trim() ||
                adding ||
                !Number.isFinite(parseInt(newModelCc, 10)) ||
                parseInt(newModelCc, 10) <= 0
              }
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
