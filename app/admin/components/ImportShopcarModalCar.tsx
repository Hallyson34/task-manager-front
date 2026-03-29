/**
 * Conteúdo interno do modal de importação Shopcar (URL → dados + imagens WebP).
 */

import { useState, useRef, useCallback } from "react";
import { Input } from "@/app/components/ui/Input";
import { Label } from "@/app/components/ui/Label";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface VehicleFeature {
  name: string;
  checked: boolean;
  category: "seguranca" | "conforto" | "multimidia" | "exterior";
}

export interface ScrapedVehicle {
  shopcarId: string;
  shopcarUrl: string;
  name: string;
  brand: string;
  model: string;
  version: string;
  motorization: string;
  category: string;
  yearManufacture: number | null;
  yearModel: number | null;
  mileage: number | null;
  fuelType: string;
  transmission: string;
  engineSize: string;
  color: string;
  price: number | null;
  doors: number | null;
  seats: number | null;
  features: VehicleFeature[];
  licensePlateEnd: string | null;
  observations: string;
  highlights: string;
  images: string[];
  imagesThumbnails: string[];
  imagePaths: string[];
  imageThumbnailPaths: string[];
  metaTitle: string;
  metaDescription: string;
  active: boolean;
  featured: boolean;
}

type ScrapeStatus = "idle" | "fetching" | "processing" | "done" | "error";

interface LogEntry {
  type: "info" | "ok" | "warn" | "error";
  message: string;
}

interface Props {
  /** Confirma importação: veículo parseado + um arquivo WebP por foto (para o formulário). */
  onApply: (vehicle: ScrapedVehicle, imageFiles: File[]) => void;
  /** Qualidade WebP (0–1). Default: 0.92 */
  webpQuality?: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const FEATURE_CATEGORY = (name: string): VehicleFeature["category"] => {
  const n = name.toLowerCase();
  if (
    /air.?bag|freio|abs|alarme|câmera de ré|sensor de est|estabilidade|tração/.test(
      n,
    )
  )
    return "seguranca";
  if (
    /mp3|bluetooth|gps|multimídia|som|usb|player|rádio|tela|dvd|android|carplay/.test(
      n,
    )
  )
    return "multimidia";
  if (
    /farol|roda|para-choque|aerofólio|engate|rack|capota|caçamba|xenon|led/.test(
      n,
    )
  )
    return "exterior";
  return "conforto";
};

const BRAND_MAP: Record<string, string> = {
  peugeot: "Peugeot",
  bmw: "BMW",
  "citro-n": "Citroën",
  citroen: "Citroën",
  "gm-chevrolet": "Chevrolet",
  honda: "Honda",
  toyota: "Toyota",
  hyundai: "Hyundai",
  ford: "Ford",
  "vw-volkswagen": "Volkswagen",
  volkswagen: "Volkswagen",
  jeep: "Jeep",
  dodge: "Dodge",
  "land-rover": "Land Rover",
  nissan: "Nissan",
  fiat: "Fiat",
  mitsubishi: "Mitsubishi",
  "mercedes-benz": "Mercedes-Benz",
  audi: "Audi",
  kia: "Kia",
  renault: "Renault",
  volvo: "Volvo",
  subaru: "Subaru",
  mini: "Mini",
  porsche: "Porsche",
  jaguar: "Jaguar",
  ram: "RAM",
  suzuki: "Suzuki",
  "alfa-romeo": "Alfa Romeo",
  lexus: "Lexus",
  ferrari: "Ferrari",
  lamborghini: "Lamborghini",
  bentley: "Bentley",
};

const CAT_MAP: Record<string, string> = {
  "Sedã Pequeno": "Sedã",
  "Sedã Médio": "Sedã",
  "Sedã Grande": "Sedã",
  Sedã: "Sedã",
  "Hatch Pequeno": "Hatch",
  "Hatch Médio": "Hatch",
  "Hatch Grande": "Hatch",
  Hatch: "Hatch",
  SUV: "SUV",
  "SUV Compacto": "SUV",
  "SUV Médio": "SUV",
  "SUV Grande": "SUV",
  "SUV Pequeno": "SUV",
  Pickup: "Pickup",
  "Pick-up": "Pickup",
  Picape: "Pickup",
  "Picape Média": "Pickup",
  "Picape Pequena": "Pickup",
  Esportivo: "Cupê",
  Sport: "Cupê",
  Cupê: "Cupê",
  Minivan: "Van",
  Van: "Van",
  Conversível: "Conversível",
};

// Versões conhecidas a extrair do título completo do anúncio
// Padrão: Modelo → (regex para versão no título, motorização)
const VERSION_PATTERNS: Array<{
  brandModel: RegExp;
  versionRx: RegExp;
  motorizationRx?: RegExp;
}> = [
  // S10 High Country, LTZ, LS, Rodeio
  { brandModel: /s10/i, versionRx: /\b(High Country|LTZ|LS|LT|Rodeio|Z71)\b/i },
  // Corolla GLi, XEi, Altis
  { brandModel: /corolla/i, versionRx: /\b(GLi|XEi|Altis|GR Sport|Cross)\b/i },
  // Onix Premier, LTZ, LT, Joy, Plus
  { brandModel: /onix/i, versionRx: /\b(Premier|LTZ|LT|Joy|Plus)\b/i },
  // Creta Platinum, Limited, Action, Smart, Comfort
  {
    brandModel: /creta/i,
    versionRx: /\b(Platinum|Limited|Action|Smart|Comfort|N Line)\b/i,
  },
  // Fusion SEL, Titanium, SE
  { brandModel: /fusion/i, versionRx: /\b(SEL|Titanium|SE|Hybrid)\b/i },
  // Mustang EcoBoost, GT, Mach 1, Shelby
  {
    brandModel: /mustang/i,
    versionRx: /\b(Mach\s*1|EcoBoost|GT|Shelby|Dark Horse)\b/i,
  },
  // Grand Cherokee Limited, Overland, Summit
  {
    brandModel: /grand.?cherokee/i,
    versionRx: /\b(Limited|Overland|Summit|Trailhawk|Laredo)\b/i,
  },
  // Renegade Longitude, Sport, Limited, Trailhawk
  {
    brandModel: /renegade/i,
    versionRx: /\b(Longitude|Sport|Limited|Trailhawk|Sahara)\b/i,
  },
  // Tracker Premier, LTZ, LT, LS
  { brandModel: /tracker/i, versionRx: /\b(Premier|LTZ|LT|LS)\b/i },
  // Ranger XLT, XLS, Limited, Raptor
  { brandModel: /ranger/i, versionRx: /\b(XLT|XLS|Limited|Raptor|Black)\b/i },
  // HR-V EXL, LX, EX, Touring
  { brandModel: /hr.?v/i, versionRx: /\b(EXL|LX|EX|Touring|Sport)\b/i },
  // City LX, EX, EXL, Sport
  { brandModel: /\bcity\b/i, versionRx: /\b(LX|EX|EXL|Sport|Touring)\b/i },
  // Gol Trendline, Comfortline, Highline
  {
    brandModel: /\bgol\b/i,
    versionRx: /\b(Trendline|Comfortline|Highline|G7)\b/i,
  },
  // Golf GTI, Comfortline, Highline, R
  {
    brandModel: /\bgolf\b/i,
    versionRx: /\b(GTI|Comfortline|Highline|Tech|R|Sportline)\b/i,
  },
  // Celta LT, LS, LTZ
  { brandModel: /\bcelta\b/i, versionRx: /\b(LT|LS|LTZ)\b/i },
  // Uno Attractive, Way, Evolution, Vivace
  {
    brandModel: /\buno\b/i,
    versionRx: /\b(Attractive|Way|Evolution|Vivace|Drive)\b/i,
  },
  // Palio Attractive, ELX, EX, Fire, Weekend
  {
    brandModel: /\bpalio\b/i,
    versionRx: /\b(Attractive|ELX|EX|Fire|Way|Weekend)\b/i,
  },
  // Montana LS, LT, LTZ
  { brandModel: /\bmontana\b/i, versionRx: /\b(LS|LT|LTZ)\b/i },
  // Sentra Advance, SV, SL
  { brandModel: /\bsentra\b/i, versionRx: /\b(Advance|SV|SL|Midnight)\b/i },
  // Range Rover Evoque Pure, Prestige, Dynamic, HSE
  {
    brandModel: /evoque/i,
    versionRx: /\b(Pure|Prestige|Dynamic|HSE|Tech|SE|R-Dynamic)\b/i,
  },
  // Journey R/T, SXT, Crossroad
  { brandModel: /\bjourney\b/i, versionRx: /\b(R\/T|SXT|Crossroad|GT)\b/i },
  // 207 Passion XS, X-Line, XR
  {
    brandModel: /\b207\b/i,
    versionRx: /\b(Passion\s*XS|XS|XR|X-Line|Rallye|WRC)\b/i,
  },
  // C3 Tendance, Exclusive, Attraction
  {
    brandModel: /\bc3\b/i,
    versionRx: /\b(Tendance|Exclusive|Attraction|Origins|Feel)\b/i,
  },
  // Camaro SS, LT, 2SS, RS
  { brandModel: /\bcamaro\b/i, versionRx: /\b(SS|LT|RS|ZL1|2SS|1LE)\b/i },
  // Série 3 (BMW) — versão é o modelo numérico: 320i, 328i, 330i, etc.
  {
    brandModel: /s[eé]rie\s*3|serie3|328|320|330|316/i,
    versionRx: /\b(316i|318i|320i|325i|328i|330i|335i|340i|M3)\b/i,
  },
];

// ─── HTML Proxies ─────────────────────────────────────────────────────────────

const HTML_PROXIES = [
  (u: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
  (u: string) => `https://corsproxy.io/?${encodeURIComponent(u)}`,
  (u: string) =>
    `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(u)}`,
];

async function fetchHtml(url: string): Promise<string> {
  for (const proxy of HTML_PROXIES) {
    try {
      const res = await fetch(proxy(url));
      if (!res.ok) continue;
      const text = await res.text();
      if (text && text.length > 500) return text;
    } catch {
      /* try next */
    }
  }
  throw new Error("Não foi possível buscar a página via proxy CORS.");
}

// ─── Image loading via <img> + canvas ────────────────────────────────────────

function loadImgViaProxy(
  imgUrl: string,
  proxyFn: (u: string) => string,
): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    const t = setTimeout(() => {
      img.src = "";
      rej(new Error("timeout"));
    }, 25000);
    img.onload = () => {
      clearTimeout(t);
      res(img);
    };
    img.onerror = () => {
      clearTimeout(t);
      rej(new Error("onerror"));
    };
    img.src = proxyFn(imgUrl);
  });
}

async function loadImage(originalUrl: string): Promise<HTMLImageElement> {
  const proxies = [
    (u: string) =>
      `https://images.weserv.nl/?url=${encodeURIComponent(u.replace(/^https?:\/\//, ""))}&output=jpg`,
    (u: string) =>
      `https://wsrv.nl/?url=${encodeURIComponent(u.replace(/^https?:\/\//, ""))}&output=jpg`,
    (u: string) => `https://corsproxy.io/?${encodeURIComponent(u)}`,
  ];
  for (const p of proxies) {
    try {
      return await loadImgViaProxy(originalUrl, p);
    } catch {
      /* next */
    }
  }
  throw new Error("Imagem inacessível em todos os proxies");
}

function canvasToWebpBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Falha ao gerar WebP"))),
      "image/webp",
      quality,
    );
  });
}

/** Uma imagem em alta → arquivo WebP para o `ImageUploader` / upload do formulário. */
async function rasterToWebpFile(
  img: HTMLImageElement,
  canvas: HTMLCanvasElement,
  index: number,
  quality: number,
): Promise<File> {
  const ctx = canvas.getContext("2d")!;
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);
  const blob = await canvasToWebpBlob(canvas, quality);
  return new File([blob], `shopcar-${index}.webp`, { type: "image/webp" });
}

// ─── Parsing ──────────────────────────────────────────────────────────────────

function brandFromSlug(slug: string): string {
  return (
    BRAND_MAP[slug.toLowerCase()] ??
    slug
      .split("-")
      .map((w) => w[0]?.toUpperCase() + w.slice(1))
      .join(" ")
  );
}

function parseVehiclePage(
  html: string,
  url: string,
): {
  vehicle: Partial<ScrapedVehicle>;
  hqImageUrls: string[];
} {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const txt = doc.body?.innerText ?? "";
  const id = url.split("/").pop() ?? "";
  const urlParts = url.split("/");
  const brandSlug = urlParts[urlParts.length - 4] ?? "";
  const brand = brandFromSlug(brandSlug);

  // ── Category + raw model from page ──────────────────────────────────────
  let category = "";
  let rawModel = "";
  const lines = txt
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes(" - ") && !line.startsWith("http")) {
      const parts = line.split(" - ");
      const catCandidate = parts[parts.length - 1].trim();
      const next = (lines[i + 1] ?? "").trim();
      if (
        catCandidate.length < 45 &&
        next.length > 1 &&
        !next.startsWith("http") &&
        !next.includes("R$")
      ) {
        category = CAT_MAP[catCandidate] ?? catCandidate;
        rawModel = next;
        break;
      }
    }
  }

  // ── Extract model (first word group) and version from rawModel ───────────
  // rawModel example: "Camaro SS 6.2 V8" or "S10 LTZ 2.8CTDi 16v 4x4 C.D."
  // Strategy: match known version patterns, then split remainder as motorization
  let model = rawModel;
  let version = "";
  let motorization = "";

  // Try each version pattern
  for (const { brandModel, versionRx } of VERSION_PATTERNS) {
    if (brandModel.test(rawModel) || brandModel.test(brand)) {
      const vm = versionRx.exec(rawModel);
      if (vm) {
        version = vm[1].trim();
        // Model = everything before the version match
        const beforeVersion = rawModel.slice(0, vm.index).trim();
        // Strip trailing numbers that are part of motorization accidentally captured
        model =
          beforeVersion.replace(/\s+\d[\d.]*\s*$/, "").trim() ||
          rawModel.split(" ")[0];
        // Motorization = everything after the version match, strip spaces
        motorization = rawModel.slice(vm.index + vm[0].length).trim();
        break;
      }
    }
  }

  // If no version pattern matched, split model vs motorization at first number
  if (!version) {
    const numIdx = rawModel.search(/\s+\d[\d.]/);
    if (numIdx > 0) {
      model = rawModel.slice(0, numIdx).trim();
      motorization = rawModel.slice(numIdx).trim();
    } else {
      model = rawModel;
    }
  }

  // Clean up motorization — remove trailing A/T
  motorization = motorization.replace(/\s*A\/T\s*$/i, "").trim();

  // Engine size from motorization
  const engM = motorization.match(/(\d+\.\d+)/);
  const engineSize = engM ? engM[1] : "";

  // ── Years ────────────────────────────────────────────────────────────────
  let yearManufacture: number | null = null;
  let yearModel: number | null = null;
  const ym = txt.match(/\b(\d{2})\/(\d{2})\b/);
  if (ym) {
    const a = +ym[1],
      b = +ym[2];
    yearManufacture = a < 50 ? 2000 + a : 1900 + a;
    yearModel = b < 50 ? 2000 + b : 1900 + b;
  }

  // ── Color ────────────────────────────────────────────────────────────────
  let color = "";
  for (const c of [
    "Prata",
    "Branca",
    "Preta",
    "Cinza",
    "Vermelha",
    "Azul",
    "Verde",
    "Amarela",
    "Laranja",
    "Marrom",
    "Bege",
    "Roxa",
    "Rosa",
    "Dourada",
    "Vinho",
    "Champagne",
    "Grafite",
    "Bronze",
    "Off-White",
  ]) {
    if (txt.includes(c)) {
      color = c;
      break;
    }
  }

  // ── Fuel ─────────────────────────────────────────────────────────────────
  let fuelType = "";
  if (txt.includes("Flex")) fuelType = "Flex";
  else if (txt.includes("Gasolina")) fuelType = "Gasolina";
  else if (txt.includes("Diesel")) fuelType = "Diesel";
  else if (txt.includes("Elétrico")) fuelType = "Elétrico";
  else if (txt.includes("Híbrido")) fuelType = "Híbrido";
  else if (txt.includes("GNV")) fuelType = "GNV";

  // ── Transmission ─────────────────────────────────────────────────────────
  let transmission = "Manual";
  if (/Autom[áa]tico/i.test(txt) || txt.includes("A/T"))
    transmission = "Automático";
  else if (txt.includes("CVT")) transmission = "CVT";

  // ── Mileage ──────────────────────────────────────────────────────────────
  let mileage: number | null = null;
  const km = txt.match(/(\d{1,3}(?:\.\d{3})*)\s*Km/i);
  if (km) mileage = parseInt(km[1].replace(/\./g, ""));

  // ── Price — first R$ occurrence ──────────────────────────────────────────
  let price: number | null = null;
  const pm = txt.match(/R\$\s*([\d.]+),\d{2}/);
  if (pm) price = parseInt(pm[1].replace(/\./g, ""));

  // ── Features ─────────────────────────────────────────────────────────────
  const features: VehicleFeature[] = [];
  const optM = txt.match(
    /Opcionais:([\s\S]*?)(?:Simulador|Ficha t[eé]cnica|Entre em contato)/i,
  );
  if (optM) {
    optM[1]
      .split("•")
      .map((s) => s.trim())
      .filter((s) => s.length > 1 && s.length < 60)
      .forEach((item) => {
        const name = item.replace(/^[\s\-•]+/, "").trim();
        if (name)
          features.push({
            name,
            checked: true,
            category: FEATURE_CATEGORY(name),
          });
      });
  }

  // ── HQ Image URLs ─────────────────────────────────────────────────────────
  // Thumbnail pattern: cdn.shopcar.com.br/redim/55/stored/veiculos/TIMESTAMPpd.jpg
  // HQ:               cdn.shopcar.com.br/stored/veiculos/TIMESTAMP.jpg
  const thumbRx =
    /cdn\.shopcar\.com\.br\/redim\/55\/stored\/veiculos\/([^"'\s]+?)pd\.jpg/g;
  const hqUrls = [...html.matchAll(thumbRx)].map(
    (m) => `https://cdn.shopcar.com.br/stored/veiculos/${m[1]}.jpg`,
  );
  const mainM = html.match(
    /cdn\.shopcar\.com\.br\/stored\/veiculos\/([^"'\s]+?)\.jpg/,
  );
  if (mainM) {
    const mu = `https://cdn.shopcar.com.br/stored/veiculos/${mainM[1]}.jpg`;
    if (!hqUrls.includes(mu)) hqUrls.unshift(mu);
  }

  // ── Name ─────────────────────────────────────────────────────────────────
  const nameParts = [brand, model, version].filter(Boolean);
  const name = nameParts.join(" ");

  return {
    vehicle: {
      shopcarId: id,
      shopcarUrl: url,
      name,
      brand,
      model,
      version,
      motorization,
      category: category || "Outros",
      yearManufacture,
      yearModel,
      mileage,
      fuelType,
      transmission,
      engineSize,
      color,
      price,
      doors: null,
      seats: null,
      features,
      licensePlateEnd: null,
      observations: "",
      highlights: "",
      metaTitle: `${name} ${yearModel ?? ""}`.trim(),
      metaDescription: `${name} seminovo, ${fuelType}${transmission === "Automático" ? ", automático" : ""}.`,
      active: true,
      featured: false,
    },
    hqImageUrls: [...new Set(hqUrls)],
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ImportShopcarModalCar({
  onApply,
  webpQuality = 0.92,
}: Props) {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<ScrapeStatus>("idle");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [result, setResult] = useState<ScrapedVehicle | null>(null);
  const [importImageFiles, setImportImageFiles] = useState<File[]>([]);
  const [imgProgress, setImgProgress] = useState({ done: 0, total: 0 });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  const addLog = useCallback(
    (message: string, type: LogEntry["type"] = "info") => {
      setLogs((prev) => [...prev, { type, message }]);
      setTimeout(
        () => logEndRef.current?.scrollIntoView({ behavior: "smooth" }),
        50,
      );
    },
    [],
  );

  const isValidUrl = (u: string) =>
    /^https?:\/\/(www\.)?shopcar\.com\.br\/veiculos\/.+\/\d+$/.test(u.trim());

  const handleScrape = async () => {
    const trimmed = url.trim();
    if (!isValidUrl(trimmed)) {
      addLog(
        "URL inválida. Use uma URL no formato: https://www.shopcar.com.br/veiculos/.../ID",
        "error",
      );
      return;
    }

    setStatus("fetching");
    setLogs([]);
    setResult(null);
    setImportImageFiles([]);
    setImgProgress({ done: 0, total: 0 });

    try {
      // ── Step 1: Fetch HTML ──────────────────────────────────────────────
      addLog("Buscando página do anúncio...");
      const html = await fetchHtml(trimmed);
      addLog("HTML obtido com sucesso.", "ok");

      // ── Step 2: Parse ───────────────────────────────────────────────────
      setStatus("processing");
      addLog("Extraindo dados do veículo...");
      const { vehicle, hqImageUrls } = parseVehiclePage(html, trimmed);

      addLog(
        `✔ Marca: ${vehicle.brand} | Modelo: ${vehicle.model} | Versão: ${vehicle.version || "—"}`,
        "ok",
      );
      addLog(
        `✔ Ano: ${vehicle.yearManufacture}/${vehicle.yearModel} | Cor: ${vehicle.color} | Preço: R$ ${vehicle.price?.toLocaleString("pt-BR") ?? "—"}`,
        "ok",
      );
      addLog(`✔ ${vehicle.features?.length ?? 0} opcionais encontrados.`, "ok");
      addLog(`✔ ${hqImageUrls.length} imagem(ns) identificada(s).`, "ok");

      // ── Step 3: Process images → WebP (formulário envia depois no save) ───
      const imageFiles: File[] = [];

      setImgProgress({ done: 0, total: hqImageUrls.length });

      for (let i = 0; i < hqImageUrls.length; i++) {
        const imgUrl = hqImageUrls[i];
        addLog(`Processando foto ${i + 1}/${hqImageUrls.length}…`);
        try {
          const imgEl = await loadImage(imgUrl);

          if (!canvasRef.current) throw new Error("Canvas indisponível");
          const file = await rasterToWebpFile(
            imgEl,
            canvasRef.current,
            i,
            webpQuality,
          );
          imageFiles.push(file);

          addLog(`  ✔ ${imgEl.naturalWidth}×${imgEl.naturalHeight}px`, "ok");
          setImgProgress({ done: i + 1, total: hqImageUrls.length });
        } catch (imgErr) {
          addLog(
            `  ⚠ Imagem ${i + 1} falhou: ${(imgErr as Error).message}`,
            "warn",
          );
          setImgProgress({ done: i + 1, total: hqImageUrls.length });
        }
      }

      setImportImageFiles(imageFiles);

      // ── Step 4: Objeto para o formulário (URLs preenchidas no save) ──────
      const finalVehicle: ScrapedVehicle = {
        ...(vehicle as ScrapedVehicle),
        images: [],
        imagesThumbnails: [],
        imagePaths: [],
        imageThumbnailPaths: [],
      };

      setResult(finalVehicle);
      setStatus("done");
      addLog(
        `\n✅ Concluído! ${imageFiles.length}/${hqImageUrls.length} foto(s) processada(s).`,
        "ok",
      );
    } catch (err) {
      setStatus("error");
      addLog(`Erro: ${(err as Error).message}`, "error");
    }
  };

  const handleReset = () => {
    setStatus("idle");
    setLogs([]);
    setResult(null);
    setImportImageFiles([]);
    setImgProgress({ done: 0, total: 0 });
    setUrl("");
  };

  const handleApplyToForm = () => {
    if (!result) return;
    onApply(result, importImageFiles);
  };

  const isRunning = status === "fetching" || status === "processing";
  const imgPct =
    imgProgress.total > 0
      ? Math.round((imgProgress.done / imgProgress.total) * 100)
      : 0;

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5 text-sm text-gray-300">
      <canvas ref={canvasRef} className="hidden" />

      {/* URL + instrução única */}
      <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5 sm:p-6">
        <p className="mb-5 max-w-2xl text-[15px] leading-relaxed text-gray-400">
          Cole a URL do anúncio. Os dados e as fotos preenchem o formulário para
          você revisar antes de publicar.
        </p>
        <Label className="mb-2 block">
          <span className="font-semibold text-white">URL</span>
        </Label>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <Input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !isRunning && handleScrape()}
            placeholder="https://www.shopcar.com.br/veiculos/marca/modelo/1234567"
            disabled={isRunning}
            className="h-11 flex-1 sm:min-w-0"
          />
          {status === "idle" || status === "error" ? (
            <button
              type="button"
              onClick={handleScrape}
              disabled={!url.trim()}
              className="h-11 shrink-0 cursor-pointer rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 px-5 text-sm font-semibold text-white shadow-lg shadow-green-500/20 transition-all hover:from-green-600 hover:to-emerald-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            >
              Buscar
            </button>
          ) : status === "done" ? (
            <button
              type="button"
              onClick={handleReset}
              className="h-11 shrink-0 cursor-pointer rounded-lg border border-gray-600 bg-gray-800/80 px-5 text-sm font-medium text-gray-200 transition-colors hover:bg-gray-700 hover:text-white"
            >
              Nova busca
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="h-11 shrink-0 cursor-not-allowed rounded-lg border border-gray-700 bg-gray-800/50 px-5 text-sm font-medium text-gray-500"
            >
              Aguarde…
            </button>
          )}
        </div>
        {url && !isValidUrl(url) && (
          <p className="mt-2 text-xs text-amber-400/90">
            Use uma URL no formato{" "}
            <span className="font-mono text-gray-400">
              shopcar.com.br/veiculos/…/ID
            </span>
          </p>
        )}
      </div>

      {/* Progress */}
      {isRunning && imgProgress.total > 0 && (
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
          <div className="mb-2 flex justify-between text-xs text-gray-500">
            <span className="font-medium text-gray-400">Fotos do anúncio</span>
            <span>
              {imgProgress.done}/{imgProgress.total} · {imgPct}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-gray-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${imgPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Log: só durante a busca; some após sucesso para caber melhor na tela */}
      {logs.length > 0 && !result && (
        <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900/50">
          <div className="flex items-center justify-between border-b border-gray-800 px-4 py-2.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Importação do anúncio
            </span>
            {isRunning && (
              <span className="flex items-center gap-2 text-xs text-green-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-400" />
                Executando
              </span>
            )}
          </div>
          <div className="scrollbar-admin max-h-36 space-y-0.5 overflow-y-auto overscroll-contain bg-gray-950/40 p-4 font-mono text-xs leading-relaxed sm:max-h-40">
            {logs.map((log, i) => (
              <div
                key={i}
                className={
                  log.type === "ok"
                    ? "text-green-400"
                    : log.type === "error"
                      ? "text-red-400"
                      : log.type === "warn"
                        ? "text-amber-400"
                        : "text-gray-500"
                }
              >
                {log.message}
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
        </div>
      )}

      {/* Resultado: só resumo + ação (detalhes no formulário) */}
      {result && (
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold text-white sm:text-xl">
                {result.name}
              </h2>
              <p className="mt-1.5 text-sm text-gray-500">
                {result.yearManufacture}/{result.yearModel} · {result.color} ·{" "}
                {result.fuelType} · {result.transmission}
              </p>
            </div>
            <div className="shrink-0 sm:text-right">
              <div className="text-xl font-bold text-green-400 sm:text-2xl">
                R$ {result.price?.toLocaleString("pt-BR") ?? "—"}
              </div>
              <div className="mt-0.5 text-xs text-gray-500">{result.category}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleApplyToForm}
            className="mt-5 cursor-pointer w-full rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 py-3 text-sm font-semibold text-white shadow-lg shadow-green-500/25 transition-all hover:from-green-600 hover:to-emerald-600"
          >
            Adicionar carro
          </button>
        </div>
      )}
    </div>
  );
}
