"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { VehicleFeature, DEFAULT_MOTORCYCLE_FEATURES } from "../../../types/vehicle";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/Select";
import { Input } from "@/app/components/ui/Input";
import { Textarea } from "@/app/components/ui/TextArea";
import { Checkbox } from "@/app/components/ui/Checkbox";
import { Label } from "@/app/components/ui/Label";
import { ImageUploader } from "@/app/components/ui/ImageUploader";
import { uploadVehicleImages } from "@/lib/vehicle-images";
import { MotorcycleBrandModelSelect } from "@/app/admin/components/motorcycle-form/MotorcycleBrandModelSelect";

const MOTORCYCLE_COLORS = [
  "Branco", "Preto", "Prata", "Cinza", "Vermelho", "Azul", "Verde",
  "Laranja", "Amarelo", "Marrom", "Rosa", "Roxo", "Grafite", "Outra",
] as const;

function colorSelectValue(
  color: string,
  palette: readonly string[],
): string | undefined {
  if (!color.trim()) return undefined;
  if (palette.includes(color)) return color;
  return "Outra";
}

interface MotorcycleFormProps {
  motorcycleId?: string;
}

export default function MotorcycleForm({ motorcycleId }: MotorcycleFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(!!motorcycleId);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [customColor, setCustomColor] = useState("");

  const [existingImageUrls, setExistingImageUrls] = useState<string[]>([]);
  const [existingThumbUrls, setExistingThumbUrls] = useState<string[]>([]);
  const [existingFullPaths, setExistingFullPaths] = useState<string[]>([]);
  const [existingThumbPaths, setExistingThumbPaths] = useState<string[]>([]);
  const [removedIndices, setRemovedIndices] = useState<number[]>([]);
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);

  const [formData, setFormData] = useState({
    brand: "",
    model: "",
    category: "",
    yearManufacture: "",
    yearModel: "",
    mileage: "",
    fuelType: "Gasolina",
    transmission: "Manual",
    engineSize: "",
    enginePower: "",
    color: "",
    price: "",
    licensePlateEnd: "",
    cylinderCapacity: "",
    style: "",
    observations: "",
    highlights: "",
    active: true,
    featured: false,
  });

  const [features, setFeatures] = useState<VehicleFeature[]>([]);

  useEffect(() => {
    const initialFeatures: VehicleFeature[] = [];
    DEFAULT_MOTORCYCLE_FEATURES.forEach((category) => {
      category.items.forEach((item) => {
        initialFeatures.push({
          category: category.category,
          name: item,
          checked: false,
        });
      });
    });
    setFeatures(initialFeatures);
    
    if (motorcycleId) {
      loadMotorcycleData();
    }
  }, [motorcycleId]);

  const loadMotorcycleData = async () => {
    if (!motorcycleId) return;
    try {
      setLoadingData(true);
      const response = await fetch(`/api/motorcycles/${motorcycleId}`);
      if (!response.ok) {
        alert("Moto não encontrada");
        return;
      }
      const motorcycle = await response.json();
      setFormData({
        brand: motorcycle.brand,
        model: motorcycle.model,
        category: motorcycle.category || "",
        yearManufacture:
          motorcycle.yearManufacture != null ? String(motorcycle.yearManufacture) : "",
        yearModel: motorcycle.yearModel != null ? String(motorcycle.yearModel) : "",
        mileage: motorcycle.mileage != null ? String(motorcycle.mileage) : "",
        fuelType: motorcycle.fuelType,
        transmission: motorcycle.transmission || "Manual",
        engineSize: motorcycle.engineSize || "",
        enginePower: motorcycle.enginePower || "",
        color: motorcycle.color,
        price:
          motorcycle.price != null
            ? String(Math.round(Number(motorcycle.price) * 100))
            : "",
        licensePlateEnd: motorcycle.licensePlateEnd || "",
        cylinderCapacity: motorcycle.cylinderCapacity || "",
        style: motorcycle.style || "",
        observations: motorcycle.observations || "",
        highlights: motorcycle.highlights || "",
        active: motorcycle.active,
        featured: motorcycle.featured || false,
      });
      setExistingImageUrls(motorcycle.images ?? []);
      setExistingThumbUrls(motorcycle.imagesThumbnails ?? []);
      setExistingFullPaths(motorcycle.imagePaths ?? []);
      setExistingThumbPaths(motorcycle.imageThumbnailPaths ?? []);
      setRemovedIndices([]);
      setNewImageFiles([]);
      if (motorcycle.color && !MOTORCYCLE_COLORS.includes(motorcycle.color as any)) {
        setFormData((prev) => ({ ...prev, color: "Outra" }));
        setCustomColor(motorcycle.color);
      } else {
        setCustomColor("");
      }
      if (motorcycle.features && Array.isArray(motorcycle.features)) {
        setFeatures((prevFeatures) =>
          prevFeatures.map((feature) => {
            const motoFeature = motorcycle.features.find(
              (f: VehicleFeature) => f.name === feature.name
            );
            return motoFeature ? { ...feature, checked: motoFeature.checked } : feature;
          })
        );
      }
    } catch (error) {
      console.error("Erro ao carregar dados da moto:", error);
      alert("Erro ao carregar dados da moto");
    } finally {
      setLoadingData(false);
    }
  };

  /** Formata quilometragem com ponto como separador de milhar (ex: 100.000) */
  const formatMileageDisplay = (raw: string) => {
    if (!raw || raw === "") return "";
    const digits = raw.replace(/\D/g, "");
    if (digits === "") return "";
    return Number(digits).toLocaleString("pt-BR", { maximumFractionDigits: 0 });
  };

  /** Anos: mesmo padrão do CarForm — só dígitos; ao sair do ano de fabricação, copia para ano do modelo */
  const handleIntegerChange = (
    field: "yearManufacture" | "yearModel",
    value: string,
  ) => {
    if (value === "" || /^\d+$/.test(value)) {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  /** Quilometragem: ao digitar guarda só dígitos e exibe formatado (100.000) em tempo real */
  const handleMileageChange = (value: string) => {
    const raw = value.replace(/\D/g, "");
    setFormData((prev) => ({ ...prev, mileage: raw }));
  };

  /**
   * Preço: centavos em string (mesmo padrão do CarForm).
   * Ex.: "8500000" = R$ 85.000,00
   */
  const formatPriceDisplay = (cents: string) => {
    if (!cents) return "";
    const n = parseInt(cents, 10);
    if (Number.isNaN(n)) return "";
    return (n / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  const handlePriceChange = (value: string) => {
    const digits = value.replace(/\D/g, "");
    setFormData((prev) => ({ ...prev, price: digits }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const yearManufacture =
      formData.yearManufacture.trim() === ""
        ? NaN
        : parseInt(formData.yearManufacture, 10);
    const yearModel =
      formData.yearModel.trim() === "" ? NaN : parseInt(formData.yearModel, 10);
    const mileage =
      formData.mileage.trim() === "" ? NaN : parseInt(formData.mileage, 10);
    const priceCents = formData.price.trim() === "" ? 0 : parseInt(formData.price, 10);
    const price = priceCents / 100;

    const resolvedColor =
      formData.color === "Outra" ? customColor.trim() : (formData.color || "");
    if (!formData.brand || !formData.model) {
      alert("Preencha todos os campos obrigatórios (Marca e Modelo)");
      return;
    }
    if (!formData.color || (formData.color === "Outra" && !resolvedColor)) {
      alert("Selecione uma cor ou, se for Outra, informe o nome da cor.");
      return;
    }
    if (
      Number.isNaN(yearManufacture) ||
      yearManufacture < 1900 ||
      yearManufacture > new Date().getFullYear() + 1
    ) {
      alert("Ano de fabricação inválido ou vazio.");
      return;
    }
    if (
      Number.isNaN(yearModel) ||
      yearModel < 1900 ||
      yearModel > new Date().getFullYear() + 1
    ) {
      alert("Ano do modelo inválido ou vazio.");
      return;
    }
    if (!Number.isNaN(mileage) && mileage < 0) {
      alert("Quilometragem não pode ser negativa.");
      return;
    }
    if (Number.isNaN(price) || price <= 0) {
      alert("Preço inválido ou vazio.");
      return;
    }

    try {
      setLoading(true);
      setUploadError(null);

      const vehicleId = motorcycleId ?? crypto.randomUUID();
      const keptUrls = existingImageUrls.filter((_, i) => !removedIndices.includes(i));
      const keptThumbUrls = existingThumbUrls.filter((_, i) => !removedIndices.includes(i));
      const keptFullPaths = existingFullPaths.filter((_, i) => !removedIndices.includes(i));
      const keptThumbPaths = existingThumbPaths.filter((_, i) => !removedIndices.includes(i));
      const removedPaths = [
        ...existingFullPaths.filter((_, i) => removedIndices.includes(i)),
        ...existingThumbPaths.filter((_, i) => removedIndices.includes(i)),
      ];

      const { imageUrls, imageThumbnails, imagePaths, imageThumbnailPaths } =
        await uploadVehicleImages({
          vehicleType: "motorcycles",
          vehicleId,
          newFiles: newImageFiles,
          keptExistingUrls: keptUrls,
          keptExistingThumbUrls: keptThumbUrls,
          keptExistingFullPaths: keptFullPaths,
          keptExistingThumbPaths: keptThumbPaths,
          removedPaths,
          onProgress: (step) => setUploadProgress(step),
        });

      setUploadProgress(null);

      const motorcycleData = {
        ...formData,
        yearManufacture,
        yearModel,
        mileage: Number.isNaN(mileage) || mileage < 0 ? 0 : mileage,
        price,
        color: resolvedColor,
        features,
        images: imageUrls,
        imagesThumbnails: imageThumbnails,
        imagePaths,
        imageThumbnailPaths,
      };

      const url = motorcycleId ? `/api/motorcycles/${motorcycleId}` : "/api/motorcycles";
      const method = motorcycleId ? "PATCH" : "POST";
      const body = motorcycleId ? motorcycleData : { ...motorcycleData, id: vehicleId };

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        router.push("/admin/motorcycles");
      } else {
        alert("Erro ao salvar moto");
      }
    } catch (error) {
      console.error("Erro ao salvar moto:", error);
      setUploadProgress(null);
      const errMsg = error instanceof Error ? error.message : "Erro ao enviar imagens";
      setUploadError(errMsg);
      alert(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleFeatureToggle = (featureName: string) => {
    setFeatures((prev) =>
      prev.map((f) =>
        f.name === featureName ? { ...f, checked: !f.checked } : f
      )
    );
  };

  const existingImageSlots = existingImageUrls
    .map((url, sourceIndex) => ({ url, sourceIndex }))
    .filter(({ sourceIndex }) => !removedIndices.includes(sourceIndex));

  const handleRemoveExistingImage = (sourceIndex: number) => {
    setRemovedIndices((prev) =>
      prev.includes(sourceIndex) ? prev : [...prev, sourceIndex].sort((a, b) => a - b),
    );
  };

  if (loadingData) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/motorcycles"
          className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-6 w-6 text-gray-400" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-white">
            {motorcycleId ? "Editar Moto" : "Adicionar Moto"}
          </h1>
          <p className="text-gray-400">
            Preencha as informações da motocicleta
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informações Básicas */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Informações Básicas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
              <MotorcycleBrandModelSelect
                brand={formData.brand}
                model={formData.model}
                style={formData.style}
                cylinderCapacity={formData.cylinderCapacity}
                onBrandChange={(value) => setFormData((prev) => ({ ...prev, brand: value }))}
                onModelChange={(value) => setFormData((prev) => ({ ...prev, model: value }))}
                onStyleSuggest={(value) => setFormData((prev) => ({ ...prev, style: value }))}
                onCylinderCapacitySuggest={(value) => setFormData((prev) => ({ ...prev, cylinderCapacity: value }))}
              />
            </div>

            <div>
              <Label className="mb-2 block"><span className="font-semibold">Combustível *</span></Label>
              <Select value={formData.fuelType || undefined} onValueChange={(value) => setFormData({ ...formData, fuelType: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Gasolina">Gasolina</SelectItem>
                  <SelectItem value="Flex">Flex</SelectItem>
                  <SelectItem value="Elétrica">Elétrica</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-2 block"><span className="font-semibold">Transmissão *</span></Label>
              <Select value={formData.transmission || undefined} onValueChange={(value) => setFormData({ ...formData, transmission: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Manual">Manual</SelectItem>
                  <SelectItem value="Automática">Automática</SelectItem>
                  <SelectItem value="Automatizada">Automatizada</SelectItem>
                  <SelectItem value="CVT">CVT</SelectItem>
                  <SelectItem value="DCT">DCT</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-2 block"><span className="font-semibold">Cor *</span></Label>
              <Select
                value={colorSelectValue(formData.color, MOTORCYCLE_COLORS)}
                onValueChange={(value) => {
                  setFormData({ ...formData, color: value });
                  if (value !== "Outra") setCustomColor("");
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a cor..." />
                </SelectTrigger>
                <SelectContent>
                  {MOTORCYCLE_COLORS.map((cor) => (
                    <SelectItem key={cor} value={cor}>
                      {cor}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formData.color === "Outra" && (
                <Input
                  className="mt-2"
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  placeholder="Digite o nome da cor"
                />
              )}
            </div>

            <div>
              <Label className="mb-2 block">Final da Placa</Label>
              <Input
                value={formData.licensePlateEnd}
                onChange={(e) => setFormData({ ...formData, licensePlateEnd: e.target.value })}
                maxLength={1}
                placeholder="Ex: 1, 5"
              />
            </div>
          </div>
        </div>

        {/* Ano e Quilometragem */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Ano e Quilometragem</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="mb-2 block">
                <span className="font-semibold">Ano de Fabricação *</span>
              </Label>
              <Input
                type="text"
                inputMode="numeric"
                value={formData.yearManufacture}
                onChange={(e) =>
                  handleIntegerChange("yearManufacture", e.target.value)
                }
                onBlur={() => {
                  if (formData.yearManufacture.trim() !== "") {
                    setFormData((prev) => ({
                      ...prev,
                      yearModel: prev.yearManufacture,
                    }));
                  }
                }}
                placeholder="Ex: 2024"
                maxLength={4}
              />
            </div>

            <div>
              <Label className="mb-2 block">
                <span className="font-semibold">Ano do Modelo *</span>
              </Label>
              <Input
                type="text"
                inputMode="numeric"
                value={formData.yearModel}
                onChange={(e) =>
                  handleIntegerChange("yearModel", e.target.value)
                }
                placeholder="Ex: 2024"
                maxLength={4}
              />
            </div>

            <div>
              <Label className="mb-2 block">
                <span className="font-semibold">Quilometragem (km)</span>
              </Label>
              <Input
                type="text"
                inputMode="numeric"
                value={formatMileageDisplay(formData.mileage)}
                onChange={(e) => handleMileageChange(e.target.value)}
                placeholder="Ex: 100.000"
              />
            </div>
          </div>
        </div>

        {/* Preço */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Preço</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="mb-2 block">
                <span className="font-semibold">Preço (R$) *</span>
              </Label>
              <Input
                type="text"
                inputMode="numeric"
                value={formData.price ? formatPriceDisplay(formData.price) : ""}
                onChange={(e) => handlePriceChange(e.target.value)}
                placeholder="R$ 0,00"
              />
            </div>
          </div>
        </div>

        {/* Imagens */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Imagens</h2>
          <p className="text-gray-400 text-sm mb-4">Máximo 10 MB por imagem. Formatos: JPEG, PNG, WebP, GIF, AVIF, BMP.</p>
          <ImageUploader
            value={newImageFiles}
            existingSlots={existingImageSlots}
            onChange={setNewImageFiles}
            onRemoveExisting={handleRemoveExistingImage}
            maxFiles={10}
          />
          {uploadProgress && (
            <p className="mt-3 text-green-400 text-sm">{uploadProgress}</p>
          )}
          {uploadError && (
            <p className="mt-3 text-red-400 text-sm">{uploadError}</p>
          )}
        </div>

        {/* Opcionais */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Opcionais</h2>
          {DEFAULT_MOTORCYCLE_FEATURES.map((category) => (
            <div key={category.category} className="mb-6 last:mb-0">
              <h3 className="text-lg font-semibold text-green-500 mb-3 capitalize">
                {category.category}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {features
                  .filter((f) => f.category === category.category)
                  .map((feature) => (
                    <label
                      key={feature.name}
                      htmlFor={feature.name}
                      className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-800/50 transition-colors cursor-pointer w-full"
                    >
                      <Checkbox
                        id={feature.name}
                        checked={feature.checked}
                        onCheckedChange={() => {
                          handleFeatureToggle(feature.name);
                        }}
                        className="flex-shrink-0"
                      />
                      <span className="text-sm flex-1 text-gray-300">{feature.name}</span>
                    </label>
                  ))}
              </div>
            </div>
          ))}
        </div>

        {/* Observações */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Observações e Destaques</h2>
          <div className="space-y-4">
            <div>
              <Label className="mb-2 block">
                Destaques
                <span className="text-gray-500 ml-2">(Principais diferenciais)</span>
              </Label>
              <Textarea
                value={formData.highlights}
                onChange={(e) => setFormData({ ...formData, highlights: e.target.value })}
                className="h-24"
                placeholder="Ex: Única dona, nunca caiu, revisões em dia"
              />
            </div>

            <div>
              <Label className="mb-2 block">Observações Gerais</Label>
              <Textarea
                value={formData.observations}
                onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
                className="h-32"
                placeholder="Informações adicionais sobre a moto, condições de venda, etc."
              />
            </div>
          </div>
        </div>

        {/* Status de Publicação */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Publicação</h2>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="active"
                checked={formData.active}
                onCheckedChange={(checked) => setFormData({ ...formData, active: checked as boolean })}
              />
              <Label htmlFor="active" className="font-medium cursor-pointer">
                Publicar no site (ativa)
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="featured"
                checked={formData.featured}
                onCheckedChange={(checked) => setFormData({ ...formData, featured: checked as boolean })}
                className="data-[state=checked]:bg-yellow-500 data-[state=checked]:border-yellow-500"
              />
              <Label htmlFor="featured" className="font-medium cursor-pointer">
                Marcar como destaque
              </Label>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg shadow-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Salvando...</span>
              </>
            ) : (
              <>
                <Save size={20} />
                <span>{motorcycleId ? "Salvar Alterações" : "Adicionar Moto"}</span>
              </>
            )}
          </button>

          <Link
            href="/admin/motorcycles"
            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition-all"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
