"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Download, Save } from "lucide-react";
import Link from "next/link";
import { VehicleFeature, DEFAULT_CAR_FEATURES } from "../../../types/vehicle";
import { BrandModelSelect } from "@/app/admin/components/car-form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/Select";
import { Input } from "@/app/components/ui/Input";
import { Textarea } from "@/app/components/ui/TextArea";
import { Checkbox } from "@/app/components/ui/Checkbox";
import { Label } from "@/app/components/ui/Label";
import { ImageUploader } from "@/app/components/ui/ImageUploader";
import { uploadVehicleImages } from "@/lib/vehicle-images";
import ImportShopcarModal, {
  type ScrapedVehicle,
} from "@/app/admin/components/ImportShopcarModal";
import {
  mapShopcarCategoryToForm,
  mapShopcarColorToForm,
  mergeShopcarFeaturesIntoForm,
} from "@/lib/admin/map-shopcar-car-import";
import { CAR_FORM_COLORS } from "@/lib/cars/car-form-colors";

function colorSelectValue(
  color: string,
  palette: readonly string[],
): string | undefined {
  if (!color.trim()) return undefined;
  if (palette.includes(color)) return color;
  return "Outra";
}

const CAR_COLORS = CAR_FORM_COLORS;

interface CarFormProps {
  carId?: string;
}

export default function CarForm({ carId }: CarFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(!!carId);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [customColor, setCustomColor] = useState("");
  const [shopcarImportOpen, setShopcarImportOpen] = useState(false);

  // Imagens: existentes (do servidor) + novos arquivos + índices removidos
  const [existingImageUrls, setExistingImageUrls] = useState<string[]>([]);
  const [existingThumbUrls, setExistingThumbUrls] = useState<string[]>([]);
  const [existingFullPaths, setExistingFullPaths] = useState<string[]>([]);
  const [existingThumbPaths, setExistingThumbPaths] = useState<string[]>([]);
  const [removedIndices, setRemovedIndices] = useState<number[]>([]);
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);

  /** Novo carro: nome segue marca/modelo/versão até o usuário editar o campo Nome. */
  const [nameTouched, setNameTouched] = useState(() => Boolean(carId));

  // Form state
  const [formData, setFormData] = useState({
    // Informações Básicas
    name: "",
    brand: "",
    model: "",
    version: "",
    category: "",
    
    // Ano e Quilometragem (string para permitir campo vazio ao limpar)
    yearManufacture: "",
    yearModel: "",
    mileage: "",
    
    // Motor e Performance
    fuelType: "Flex",
    transmission: "Manual",
    engineSize: "",
    
    // Cor e Acabamento
    color: "",
    
    // Preço (string para permitir campo vazio ao limpar)
    price: "",
    
    // Documentação
    licensePlateEnd: "",
    
    // Características (string para permitir campo vazio ao limpar)
    doors: "4",
    seats: "5",
    
    // Observações
    observations: "",
    highlights: "",
    
    // Metadata
    active: true,
    featured: false,
  });

  const [features, setFeatures] = useState<VehicleFeature[]>([]);

  useEffect(() => {
    // Inicializar features
    const initialFeatures: VehicleFeature[] = [];
    DEFAULT_CAR_FEATURES.forEach((category) => {
      category.items.forEach((item) => {
        initialFeatures.push({
          category: category.category,
          name: item,
          checked: false,
        });
      });
    });
    setFeatures(initialFeatures);
    
    // Se está editando, carregar dados
    if (carId) {
      loadCarData();
    }
  }, [carId]);

  useEffect(() => {
    if (nameTouched) return;
    const parts = [formData.brand, formData.model, formData.version]
      .map((s) => (s ?? "").trim())
      .filter(Boolean);
    const built = parts.join(" ");
    setFormData((prev) => (prev.name === built ? prev : { ...prev, name: built }));
  }, [formData.brand, formData.model, formData.version, nameTouched]);

  const loadCarData = async () => {
    if (!carId) return;
    try {
      setLoadingData(true);
      const response = await fetch(`/api/cars/${carId}`);
      if (!response.ok) {
        alert("Carro não encontrado");
        return;
      }
      const car = await response.json();
      setFormData({
        name: car.name ?? "",
        brand: car.brand,
        model: car.model,
        version: car.version ?? "",
        category: car.category || "",
        yearManufacture: car.yearManufacture != null ? String(car.yearManufacture) : "",
        yearModel: car.yearModel != null ? String(car.yearModel) : "",
        mileage: car.mileage != null ? String(car.mileage) : "",
        fuelType: car.fuelType,
        transmission: car.transmission,
        engineSize: car.engineSize || "",
        color: car.color,
        price: car.price != null ? String(Math.round(Number(car.price) * 100)) : "",
        licensePlateEnd: car.licensePlateEnd || "",
        doors: car.doors != null ? String(car.doors) : "4",
        seats: car.seats != null ? String(car.seats) : "5",
        observations: car.observations || "",
        highlights: car.highlights || "",
        active: car.active,
        featured: car.featured || false,
      });
      if (car.color && !CAR_COLORS.includes(car.color as any)) {
        setFormData((prev) => ({ ...prev, color: "Outra" }));
        setCustomColor(car.color);
      } else {
        setCustomColor("");
      }
      setExistingImageUrls(car.images ?? []);
      setExistingThumbUrls(car.imagesThumbnails ?? []);
      setExistingFullPaths(car.imagePaths ?? []);
      setExistingThumbPaths(car.imageThumbnailPaths ?? []);
      setRemovedIndices([]);
      setNewImageFiles([]);
      if (car.features && Array.isArray(car.features)) {
        setFeatures((prevFeatures) =>
          prevFeatures.map((feature) => {
            const carFeature = car.features.find(
              (f: VehicleFeature) => f.name === feature.name
            );
            return carFeature ? { ...feature, checked: carFeature.checked } : feature;
          })
        );
      }
    } catch (error) {
      console.error("Erro ao carregar dados do carro:", error);
      alert("Erro ao carregar dados do carro");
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

  /** Aceita apenas vazio ou números inteiros (regex) */
  const handleIntegerChange = (field: "yearManufacture" | "yearModel" | "mileage" | "doors" | "seats", value: string) => {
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
   * Preço: trabalha com centavos (inteiro) para evitar bugs de cursor.
   * Estado price guarda apenas dígitos de centavos (ex: "8500000" = R$ 85.000,00).
   * A cada tecla: extrai dígitos, formata como moeda.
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

    const yearManufacture = formData.yearManufacture.trim() === "" ? NaN : parseInt(formData.yearManufacture, 10);
    const yearModel = formData.yearModel.trim() === "" ? NaN : parseInt(formData.yearModel, 10);
    const mileage = formData.mileage.trim() === "" ? NaN : parseInt(formData.mileage, 10);
    const priceCents = formData.price.trim() === "" ? 0 : parseInt(formData.price, 10);
    const price = priceCents / 100;
    const doors = formData.doors.trim() === "" ? 4 : parseInt(formData.doors, 10) || 4;
    const seats = formData.seats.trim() === "" ? 5 : parseInt(formData.seats, 10) || 5;

    const resolvedColor =
      formData.color === "Outra" ? customColor.trim() : (formData.color || "");
    if (!formData.brand || !formData.model || !formData.category) {
      alert("Preencha todos os campos obrigatórios (Marca, Modelo e Categoria)");
      return;
    }
    const nameTrimmed = formData.name.trim();
    if (!nameTrimmed) {
      alert("Informe o nome do carro (ou preencha Marca e Modelo para sugerir automaticamente).");
      return;
    }
    if (!formData.color || (formData.color === "Outra" && !resolvedColor)) {
      alert("Selecione uma cor ou, se for Outra, informe o nome da cor.");
      return;
    }
    if (Number.isNaN(yearManufacture) || yearManufacture < 1900 || yearManufacture > new Date().getFullYear() + 1) {
      alert("Ano de fabricação inválido ou vazio.");
      return;
    }
    if (Number.isNaN(yearModel) || yearModel < 1900 || yearModel > new Date().getFullYear() + 1) {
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

      const vehicleId = carId ?? crypto.randomUUID();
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
          vehicleType: "cars",
          vehicleId,
          newFiles: newImageFiles,
          keptExistingUrls: keptUrls,
          keptExistingThumbUrls: keptThumbUrls,
          keptExistingFullPaths: keptFullPaths,
          keptExistingThumbPaths: keptThumbPaths,
          removedPaths,
          onProgress: (step, _percent) => setUploadProgress(step),
        });

      setUploadProgress(null);

      const carData = {
        ...formData,
        name: nameTrimmed,
        version: formData.version.trim() || null,
        color: resolvedColor,
        yearManufacture,
        yearModel,
        mileage: Number.isNaN(mileage) || mileage < 0 ? undefined : mileage,
        price,
        doors,
        seats,
        features,
        images: imageUrls,
        imagesThumbnails: imageThumbnails,
        imagePaths,
        imageThumbnailPaths,
      };

      const url = carId ? `/api/cars/${carId}` : "/api/cars";
      const method = carId ? "PATCH" : "POST";
      const body = carId ? carData : { ...carData, id: vehicleId };

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        router.push("/admin/cars");
      } else {
        alert("Erro ao salvar carro");
      }
    } catch (error) {
      console.error("Erro ao salvar carro:", error);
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

  const applyShopcarImport = (vehicle: ScrapedVehicle, imageFiles: File[]) => {
    const { color, customColor: cc } = mapShopcarColorToForm(vehicle.color || "");
    const category = mapShopcarCategoryToForm(vehicle.category || "");
    const priceCents =
      vehicle.price != null && vehicle.price > 0
        ? String(Math.round(vehicle.price * 100))
        : "";

    setFormData({
      name: (vehicle.name || "").trim(),
      brand: vehicle.brand || "",
      model: vehicle.model || "",
      version: (vehicle.version || "").trim(),
      category,
      yearManufacture:
        vehicle.yearManufacture != null ? String(vehicle.yearManufacture) : "",
      yearModel: vehicle.yearModel != null ? String(vehicle.yearModel) : "",
      mileage:
        vehicle.mileage != null ? String(vehicle.mileage) : "",
      fuelType: vehicle.fuelType || "Flex",
      transmission: vehicle.transmission || "Manual",
      engineSize: (vehicle.engineSize || "").trim(),
      color: color || "Prata",
      price: priceCents,
      licensePlateEnd: (vehicle.licensePlateEnd || "").slice(0, 1),
      doors:
        vehicle.doors != null && vehicle.doors >= 2 && vehicle.doors <= 5
          ? String(vehicle.doors)
          : "4",
      seats:
        vehicle.seats != null && vehicle.seats >= 2 && vehicle.seats <= 9
          ? String(vehicle.seats)
          : "5",
      observations: (vehicle.observations || "").trim(),
      highlights: (vehicle.highlights || "").trim(),
      active: vehicle.active ?? true,
      featured: vehicle.featured ?? false,
    });
    setCustomColor(cc);
    setNameTouched(true);
    setFeatures((prev) =>
      mergeShopcarFeaturesIntoForm(prev, vehicle.features || []),
    );
    setExistingImageUrls([]);
    setExistingThumbUrls([]);
    setExistingFullPaths([]);
    setExistingThumbPaths([]);
    setRemovedIndices([]);
    setNewImageFiles(imageFiles);
    setUploadError(null);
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
      <ImportShopcarModal
        open={shopcarImportOpen}
        onOpenChange={setShopcarImportOpen}
        onApply={applyShopcarImport}
      />

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/cars"
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-6 w-6 text-gray-400" />
          </Link>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              {carId ? "Editar Carro" : "Novo Carro"}
            </h1>
            <p className="text-gray-400 mt-1">
              Preencha os dados do veículo
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShopcarImportOpen(true)}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-green-500/40 bg-green-500/10 px-4 py-2.5 text-sm font-medium text-green-400 transition-colors hover:bg-green-500/20"
        >
          <Download className="h-4 w-4 shrink-0" />
          Importar do Shopcar
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informações Básicas - z-10 para dropdown de marca/modelo ficar acima das próximas seções */}
        <div className="relative z-10 bg-gray-900/50 border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Informações Básicas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BrandModelSelect
              brand={formData.brand}
              model={formData.model}
              onBrandChange={(brand) =>
                setFormData((prev) => ({ ...prev, brand, model: "" }))
              }
              onModelChange={(model) =>
                setFormData((prev) => ({ ...prev, model }))
              }
              onCategorySuggest={(category) =>
                setFormData((prev) => ({ ...prev, category }))
              }
            />

            <div>
              <Label className="mb-2 block"><span className="font-semibold">Categoria *</span></Label>
              <Select value={formData.category || undefined} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sedã">Sedã</SelectItem>
                  <SelectItem value="Hatch">Hatch</SelectItem>
                  <SelectItem value="SUV">SUV</SelectItem>
                  <SelectItem value="Pickup">Pickup</SelectItem>
                  <SelectItem value="Van">Van</SelectItem>
                  <SelectItem value="Conversível">Conversível</SelectItem>
                  <SelectItem value="Cupê">Cupê</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-2 block">Versão</Label>
              <Input
                value={formData.version}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, version: e.target.value }))
                }
                placeholder="Ex.: EXL, Touring, Highline, LTZ, etc."
              />
            </div>

            <div className="md:col-span-2">
              <Label className="mb-2 block"><span className="font-semibold">Cor *</span></Label>
              <Select
                value={colorSelectValue(formData.color, CAR_COLORS)}
                onValueChange={(value) => {
                  setFormData({ ...formData, color: value });
                  if (value !== "Outra") setCustomColor("");
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a cor..." />
                </SelectTrigger>
                <SelectContent>
                  {CAR_COLORS.map((cor) => (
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
          </div>
        </div>

        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
          <Label className="mb-2 block">
            <span className="font-semibold">Nome do Anúncio *</span>
            <span className="text-gray-500 font-normal ml-2">
              (sugerido: Marca + Modelo + Versão)
            </span>
          </Label>
          <Input
            value={formData.name}
            onChange={(e) => {
              setNameTouched(true);
              setFormData((prev) => ({ ...prev, name: e.target.value }));
            }}
            placeholder="Ex.: Honda Civic EXL"
            className="text-base"
          />
        </div>

        {/* Ano e Quilometragem */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Ano e Quilometragem</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="mb-2 block"><span className="font-semibold">Ano de Fabricação *</span></Label>
              <Input
                type="text"
                inputMode="numeric"
                value={formData.yearManufacture}
                onChange={(e) => handleIntegerChange("yearManufacture", e.target.value)}
                onBlur={() => {
                  if (formData.yearManufacture.trim() !== "") {
                    setFormData((prev) => ({ ...prev, yearModel: prev.yearManufacture }));
                  }
                }}
                placeholder="Ex: 2024"
                maxLength={4}
              />
            </div>

            <div>
              <Label className="mb-2 block"><span className="font-semibold">Ano do Modelo *</span></Label>
              <Input
                type="text"
                inputMode="numeric"
                value={formData.yearModel}
                onChange={(e) => handleIntegerChange("yearModel", e.target.value)}
                placeholder="Ex: 2024"
                maxLength={4}
              />
            </div>

            <div>
              <Label className="mb-2 block"><span className="font-semibold">Quilometragem (km)</span></Label>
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

        {/* Motor e Performance */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Motor e Performance</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="mb-2 block"><span className="font-semibold">Combustível *</span></Label>
              <Select 
                value={formData.fuelType || undefined} 
                onValueChange={(value) => setFormData({ ...formData, fuelType: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Flex">Flex</SelectItem>
                  <SelectItem value="Gasolina">Gasolina</SelectItem>
                  <SelectItem value="Etanol">Etanol</SelectItem>
                  <SelectItem value="Diesel">Diesel</SelectItem>
                  <SelectItem value="Elétrico">Elétrico</SelectItem>
                  <SelectItem value="Híbrido">Híbrido</SelectItem>
                  <SelectItem value="GNV">GNV</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-2 block"><span className="font-semibold">Câmbio *</span></Label>
              <Select 
                value={formData.transmission || undefined} 
                onValueChange={(value) => setFormData({ ...formData, transmission: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Manual">Manual</SelectItem>
                  <SelectItem value="Automático">Automático</SelectItem>
                  <SelectItem value="Automatizado">Automatizado</SelectItem>
                  <SelectItem value="CVT">CVT</SelectItem>
                  <SelectItem value="DCT">DCT</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-2 block">Motorização</Label>
              <Input
                value={formData.engineSize}
                onChange={(e) => setFormData({ ...formData, engineSize: e.target.value })}
                placeholder="Ex: 2.0"
              />
            </div>
          </div>
        </div>

        {/* Documentação e Características */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Documentação e Características</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="mb-2 block">Final da Placa</Label>
              <Input
                value={formData.licensePlateEnd}
                onChange={(e) => setFormData({ ...formData, licensePlateEnd: e.target.value })}
                maxLength={1}
                placeholder="Ex: 1, 5"
              />
            </div>

            <div>
              <Label className="mb-2 block">Portas</Label>
              <Input
                type="text"
                inputMode="numeric"
                value={formData.doors}
                onChange={(e) => handleIntegerChange("doors", e.target.value)}
                placeholder="Ex: 4"
                maxLength={1}
              />
            </div>

            <div>
              <Label className="mb-2 block">Lugares</Label>
              <Input
                type="text"
                inputMode="numeric"
                value={formData.seats}
                onChange={(e) => handleIntegerChange("seats", e.target.value)}
                placeholder="Ex: 5"
                maxLength={1}
              />
            </div>
          </div>
        </div>

        {/* Preço e Negociação */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Preço</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="mb-2 block"><span className="font-semibold">Preço (R$) *</span></Label>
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
        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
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
        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Opcionais</h2>
          {DEFAULT_CAR_FEATURES.map((category) => (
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
        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Observações e Destaques</h2>
          <div className="space-y-4">
            <div>
              <Label className="mb-2 block">
                Destaques
                <span className="text-gray-500 ml-2">(Principais diferenciais do veículo)</span>
              </Label>
              <Textarea
                value={formData.highlights}
                onChange={(e) => setFormData({ ...formData, highlights: e.target.value })}
                className="h-24"
                placeholder="Ex: Única dona, nunca batido, baixa quilometragem, estado de 0km"
              />
            </div>

            <div>
              <Label className="mb-2 block">Observações Gerais</Label>
              <Textarea
                value={formData.observations}
                onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
                className="h-32"
                placeholder="Informações adicionais sobre o veículo, condições de venda, etc."
              />
            </div>
          </div>
        </div>

        {/* Status de Publicação */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Publicação</h2>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="active"
                checked={formData.active}
                onCheckedChange={(checked) => setFormData({ ...formData, active: checked as boolean })}
              />
              <Label htmlFor="active" className="font-medium cursor-pointer">
                Publicar no site (ativo)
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
                <span>{carId ? "Salvar Alterações" : "Adicionar Carro"}</span>
              </>
            )}
          </button>

          <Link
            href="/admin/cars"
            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition-all"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
