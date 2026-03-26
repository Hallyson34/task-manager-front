"use client";

import { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Share2,
  Star,
  Calendar,
  Gauge,
  Fuel,
  Cog,
  Palette,
  Tag,
  DoorOpen,
  Users,
  FileText,
  Clock,
  Shield,
  BadgeCheck,
  Phone,
  Eye,
  CircleDot,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface Feature {
  category: string;
  name: string;
  icon?: string;
  checked?: boolean;
}

interface Spec {
  icon: ReactNode;
  label: string;
  value: string | number;
}

interface VehicleDetailShellProps {
  type: "car" | "motorcycle";
  vehicle: {
    id: string;
    brand: string;
    model: string;
    version?: string;
    category?: string;
    yearManufacture: number;
    yearModel: number;
    mileage?: number | null;
    fuelType: string;
    transmission: string;
    engineSize?: string;
    color: string;
    price: number | string;
    acceptsTrade: boolean;
    doors?: number;
    seats?: number;
    features: Feature[] | string;
    licensePlateEnd?: string;
    observations?: string;
    highlights?: string;
    slug: string;
    images: string[];
    active: boolean;
    sold: boolean;
    featured: boolean;
    viewCount: number;
    createdAt: string;
    style?: string;
    cylinderCapacity?: string;
    enginePower?: string;
    condition?: string;
    licensed?: boolean;
    ownerCount?: number;
    factoryReviewed?: boolean;
    scheduledReviews?: boolean;
  };
  galleryNode: ReactNode;
  backHref: string;
  crossLinkHref?: string;
  crossLinkLabel?: string;
  crossLinkIcon?: ReactNode;
  whatsappNumber: string;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const fmt = (v: number | string) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(typeof v === "string" ? parseFloat(v) : v);

const fmtN = (n: number) => new Intl.NumberFormat("pt-BR").format(n);

const parseFeatures = (f: Feature[] | string): Feature[] => {
  if (typeof f === "string") {
    try {
      return JSON.parse(f);
    } catch {
      return [];
    }
  }
  return f || [];
};

/* ------------------------------------------------------------------ */
/*  Reusable sub-components                                            */
/* ------------------------------------------------------------------ */

/** Small info chip used for quick specs */
function QuickSpecChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-zinc-900/80 border border-zinc-800/60 rounded-lg px-3 py-2 text-center">
      <p className="text-[10px] uppercase tracking-wider text-zinc-500">
        {label}
      </p>
      <p className="text-sm font-semibold text-white mt-0.5">{value}</p>
    </div>
  );
}

/** Badge component */
function Badge({
  children,
  variant = "green",
}: {
  children: ReactNode;
  variant?: "green" | "red" | "outline";
}) {
  const styles = {
    green: "bg-green-500 text-black",
    red: "bg-red-600 text-white",
    outline: "text-green-400 bg-green-500/10 border border-green-500/20",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-md ${styles[variant]}`}
    >
      {children}
    </span>
  );
}

/** Section card wrapper */
function SectionCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-zinc-900/60 border border-zinc-800/50 rounded-xl p-4 sm:p-5 ${className}`}
    >
      {children}
    </div>
  );
}

/** Section heading */
function SectionHeading({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <h2 className="text-sm font-bold mb-3 flex items-center gap-2">
      <span className="text-green-500">{icon}</span>
      {children}
    </h2>
  );
}

/* ------------------------------------------------------------------ */
/*  Spec builder                                                       */
/* ------------------------------------------------------------------ */
function buildSpecs(
  type: "car" | "motorcycle",
  vehicle: VehicleDetailShellProps["vehicle"],
  km: string,
): Spec[] {
  const specs: Spec[] = [
    { icon: <Tag size={14} />, label: "Marca", value: vehicle.brand },
    { icon: <Tag size={14} />, label: "Modelo", value: vehicle.model },
  ];

  if (vehicle.version)
    specs.push({
      icon: <Tag size={14} />,
      label: "Versão",
      value: vehicle.version,
    });
  if (vehicle.category)
    specs.push({
      icon: <Tag size={14} />,
      label: "Categoria",
      value: vehicle.category,
    });

  specs.push({
    icon: <Calendar size={14} />,
    label: "Ano",
    value: `${vehicle.yearManufacture}/${vehicle.yearModel}`,
  });
  specs.push({ icon: <Gauge size={14} />, label: "Quilometragem", value: km });
  specs.push({
    icon: <Fuel size={14} />,
    label: "Combustível",
    value: vehicle.fuelType,
  });
  specs.push({
    icon: <Cog size={14} />,
    label: "Câmbio",
    value: vehicle.transmission,
  });

  if (vehicle.engineSize)
    specs.push({
      icon: <Gauge size={14} />,
      label: "Motor",
      value: vehicle.engineSize,
    });

  specs.push({
    icon: <Palette size={14} />,
    label: "Cor",
    value: vehicle.color,
  });

  if (type === "car") {
    if (vehicle.doors)
      specs.push({
        icon: <DoorOpen size={14} />,
        label: "Portas",
        value: vehicle.doors,
      });
    if (vehicle.seats)
      specs.push({
        icon: <Users size={14} />,
        label: "Lugares",
        value: vehicle.seats,
      });
  }

  if (type === "motorcycle") {
    if (vehicle.style)
      specs.push({
        icon: <Tag size={14} />,
        label: "Estilo",
        value: vehicle.style,
      });
    if (vehicle.cylinderCapacity)
      specs.push({
        icon: <Gauge size={14} />,
        label: "Cilindrada",
        value: vehicle.cylinderCapacity,
      });
    if (vehicle.enginePower)
      specs.push({
        icon: <Gauge size={14} />,
        label: "Potência",
        value: vehicle.enginePower,
      });
    if (vehicle.condition)
      specs.push({
        icon: <Shield size={14} />,
        label: "Condição",
        value: vehicle.condition,
      });
    if (vehicle.ownerCount !== undefined)
      specs.push({
        icon: <Users size={14} />,
        label: "Donos",
        value: vehicle.ownerCount,
      });
    if (vehicle.licensed !== undefined)
      specs.push({
        icon: <BadgeCheck size={14} />,
        label: "Licenciada",
        value: vehicle.licensed ? "Sim" : "Não",
      });
    if (vehicle.factoryReviewed)
      specs.push({
        icon: <Shield size={14} />,
        label: "Revisão de fábrica",
        value: "Sim",
      });
    if (vehicle.scheduledReviews)
      specs.push({
        icon: <Clock size={14} />,
        label: "Revisões em dia",
        value: "Sim",
      });
  }

  if (vehicle.licensePlateEnd)
    specs.push({
      icon: <FileText size={14} />,
      label: "Final da placa",
      value: vehicle.licensePlateEnd,
    });

  return specs;
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
export function VehicleDetailShell({
  type,
  vehicle,
  galleryNode,
  backHref,
  whatsappNumber,
}: VehicleDetailShellProps) {
  const price = fmt(vehicle.price);
  const features = parseFeatures(vehicle.features);
  const km =
    vehicle.mileage != null && vehicle.mileage > 0
      ? `${fmtN(vehicle.mileage)} km`
      : "A consultar";

  const msg = encodeURIComponent(
    `Olá! Vi ${type === "car" ? "o carro" : "a moto"} ${vehicle.brand} ${vehicle.model}${vehicle.version ? ` ${vehicle.version}` : ""} ${vehicle.yearModel} no site e gostei. Ainda está disponível?`,
  );
  const waUrl = `https://wa.me/${whatsappNumber}?text=${msg}`;

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${vehicle.brand} ${vehicle.model}`,
          url,
        });
      } catch {
        /* user cancelled */
      }
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  const featureGroups = features
    .filter((f) => f.checked === true)
    .reduce(
      (acc, f) => {
        const cat = f.category || "Outros";
        (acc[cat] ??= []).push(f);
        return acc;
      },
      {} as Record<string, Feature[]>,
    );

  const specs = buildSpecs(type, vehicle, km);
  const hasFeatures = Object.keys(featureGroups).length > 0;

  /* Shared UI blocks */
  const badgesBlock = (
    <div className="flex items-center gap-2 flex-wrap">
      {vehicle.featured && (
        <Badge variant="green">
          <Star size={9} fill="currentColor" /> DESTAQUE
        </Badge>
      )}
      {vehicle.sold && <Badge variant="red">VENDIDO</Badge>}
      {vehicle.acceptsTrade && (
        <Badge variant="outline">
          <BadgeCheck size={10} /> Aceita troca
        </Badge>
      )}
    </div>
  );

  const titleBlock = (size: "lg" | "sm") => (
    <>
      <h1
        className={`font-bold leading-tight ${size === "lg" ? "text-2xl xl:text-3xl" : "text-xl"}`}
      >
        {vehicle.brand} {vehicle.model}
      </h1>
      {vehicle.version && (
        <p className="text-sm text-zinc-400 mt-0.5">{vehicle.version}</p>
      )}
    </>
  );

  const priceBlock = (size: "lg" | "sm") => (
    <p
      className={`font-extrabold text-green-500 ${size === "lg" ? "text-3xl xl:text-4xl" : "text-2xl"}`}
    >
      {price}
    </p>
  );

  const ctaDesktop = (
    <div className="flex gap-2">
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="
          flex-1 flex items-center justify-center gap-2.5
          bg-green-600 hover:bg-green-500 active:bg-green-700
          text-white font-bold py-3.5 rounded-xl
          transition-colors cursor-pointer text-sm
          shadow-lg shadow-green-600/20
        "
      >
        <FaWhatsapp size={18} /> Tenho interesse
      </a>
      <a
        href={`tel:${whatsappNumber}`}
        className="
          flex items-center justify-center gap-2
          border border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500
          font-medium py-3.5 px-6 rounded-xl
          transition-colors cursor-pointer text-sm
        "
      >
        <Phone size={15} /> Ligar
      </a>
    </div>
  );

  const specsGrid = (cols: 1 | 2) => (
    <div className={cols === 2 ? "grid grid-cols-2 gap-x-6 gap-y-0" : ""}>
      {specs.map((s, i) => (
        <div
          key={i}
          className="flex items-center gap-2.5 py-2.5 border-b border-zinc-800/40 last:border-0"
        >
          <span className="text-green-500/60">{s.icon}</span>
          <span className="text-[13px] text-zinc-400 flex-1">{s.label}</span>
          <span className="text-[13px] font-semibold text-white">
            {s.value}
          </span>
        </div>
      ))}
    </div>
  );

  const renderFeaturesBlock = () =>
    hasFeatures ? (
      <SectionCard>
        <SectionHeading icon={<Shield size={14} />}>
          Opcionais e equipamentos
        </SectionHeading>
        <div className="space-y-3">
          {Object.entries(featureGroups).map(([cat, items]) => (
            <div key={cat}>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1.5">
                {cat}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {items.map((f) => (
                  <span
                    key={f.name}
                    className="
                    inline-flex items-center gap-1 text-xs
                    bg-zinc-800/80 text-zinc-200 px-2.5 py-1 rounded-md
                    border border-zinc-700/30
                  "
                  >
                    <CircleDot size={8} className="text-green-500/60" />
                    {f.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    ) : null;

  const renderObservationsBlock = () =>
    vehicle.observations ? (
      <SectionCard>
        <SectionHeading icon={<FileText size={14} />}>Observações</SectionHeading>
        <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
          {vehicle.observations}
        </p>
      </SectionCard>
    ) : null;

  return (
    <div className="min-h-screen bg-black text-white">
      {/* ═══════════ NAV ═══════════ */}
      <nav className="sticky top-0 z-40 bg-black/80 backdrop-blur-md border-b border-zinc-800/60">
        <div className="container mx-auto px-4 h-12 flex items-center justify-between">
          <Link
            href={backHref}
            className="flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors text-sm cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">
              {type === "car" ? "Carros" : "Motos"}
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {vehicle.viewCount > 0 && (
              <span className="hidden sm:flex items-center gap-1 text-zinc-500 text-xs">
                <Eye size={12} />
                {fmtN(vehicle.viewCount)} visualizações
              </span>
            )}
            <button
              type="button"
              onClick={share}
              className="flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors text-sm cursor-pointer"
            >
              <Share2 size={15} />
              <span className="hidden sm:inline">Compartilhar</span>
            </button>
          </div>
        </div>
      </nav>

      {/* ═══════════ DESKTOP LAYOUT ═══════════ */}
      <div className="hidden lg:block">
        <div className="container mx-auto px-4 py-6 xl:py-8">
          <div className="grid grid-cols-12 gap-6 xl:gap-8 items-start">
            {/* Esquerda: galeria + opcionais (colado na imagem, mesma largura) */}
            <div className="col-span-7 min-w-0 space-y-2">
              {galleryNode}
              {hasFeatures && renderFeaturesBlock()}
            </div>

            {/* Direita: infos + ficha técnica + observações coladas na ficha (altura independente) */}
            <div className="col-span-5 min-w-0">
              <div className="sticky top-16 space-y-5">
                {/* Badges */}
                {badgesBlock}

                {/* Title */}
                <div className="mt-2">{titleBlock("lg")}</div>

                {/* Price */}
                <div className="mt-1">{priceBlock("lg")}</div>

                {/* Highlights */}
                {vehicle.highlights && (
                  <p className="text-sm text-green-400/80 leading-relaxed">
                    {vehicle.highlights}
                  </p>
                )}

                {/* CTA buttons */}
                {ctaDesktop}

                {/* Quick specs cards */}
                <div className="grid grid-cols-3 gap-2">
                  <QuickSpecChip
                    label="Ano"
                    value={`${vehicle.yearManufacture}/${vehicle.yearModel}`}
                  />
                  <QuickSpecChip label="Km" value={km} />
                  <QuickSpecChip label="Câmbio" value={vehicle.transmission} />
                </div>

                {/* Ficha técnica + observações com pouco espaço entre eles */}
                <div className="space-y-2">
                  <SectionCard>
                    <SectionHeading icon={<FileText size={14} />}>
                      Ficha técnica
                    </SectionHeading>
                    {specsGrid(2)}
                  </SectionCard>
                  {vehicle.observations && renderObservationsBlock()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════ MOBILE LAYOUT ═══════════ */}
      <div className="lg:hidden px-3 sm:px-4 pt-3 pb-28 space-y-4">
        {/* Galeria + opcionais colados (mesma coluna que no desktop) */}
        <div className="space-y-2">
          {galleryNode}
          {hasFeatures && renderFeaturesBlock()}
        </div>

        {/* Title + Price block */}
        <div>
          {badgesBlock}
          <div className="mt-1.5">{titleBlock("sm")}</div>
          <div className="mt-2">{priceBlock("sm")}</div>
          {vehicle.acceptsTrade && (
            <Badge variant="outline">
              <BadgeCheck size={10} /> Aceita troca
            </Badge>
          )}
        </div>

        {/* Quick specs */}
        <div className="grid grid-cols-3 gap-2">
          <QuickSpecChip
            label="Ano"
            value={`${vehicle.yearManufacture}/${vehicle.yearModel}`}
          />
          <QuickSpecChip label="Km" value={km} />
          <QuickSpecChip label="Câmbio" value={vehicle.transmission} />
        </div>

        {/* Highlights */}
        {vehicle.highlights && (
          <p className="text-sm text-green-400/80 leading-relaxed">
            {vehicle.highlights}
          </p>
        )}

        {/* Ficha técnica + observações coladas (altura só do conteúdo) */}
        <div className="space-y-2">
          <SectionCard>
            <SectionHeading icon={<FileText size={14} />}>
              Ficha técnica
            </SectionHeading>
            {specsGrid(1)}
          </SectionCard>
          {vehicle.observations && renderObservationsBlock()}
        </div>
      </div>

      {/* ═══════════ MOBILE FIXED CTA ═══════════ */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-md border-t border-zinc-800/60 px-4 py-3 lg:hidden">
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-lg font-bold text-green-500 leading-tight">
              {price}
            </p>
            <p className="text-[11px] text-zinc-500 truncate">
              {vehicle.brand} {vehicle.model} {vehicle.yearModel}
            </p>
          </div>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="
              flex items-center gap-2
              bg-green-600 hover:bg-green-500 active:bg-green-700
              text-white font-bold px-5 py-3 rounded-xl
              transition-colors cursor-pointer text-sm flex-shrink-0
              shadow-lg shadow-green-600/20
            "
          >
            <FaWhatsapp size={16} /> Tenho interesse
          </a>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Skeleton                                                           */
/* ------------------------------------------------------------------ */
export function VehicleDetailSkeleton() {
  return (
    <div className="min-h-screen bg-black text-white animate-pulse">
      {/* Nav skeleton */}
      <nav className="border-b border-zinc-800/60">
        <div className="container mx-auto px-4 h-12 flex items-center justify-between">
          <div className="w-16 h-4 bg-zinc-900 rounded" />
          <div className="w-20 h-4 bg-zinc-900 rounded" />
        </div>
      </nav>

      {/* Desktop skeleton */}
      <div className="hidden lg:block container mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-7">
            <div
              className="rounded-xl bg-zinc-900"
              style={{ aspectRatio: "4 / 3" }}
            />
            <div className="flex gap-1 mt-1.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-md bg-zinc-900"
                  style={{ width: 60, height: 45 }}
                />
              ))}
            </div>
          </div>
          <div className="col-span-5 space-y-4">
            <div className="h-7 bg-zinc-900 rounded w-2/3" />
            <div className="h-4 bg-zinc-900 rounded w-1/3" />
            <div className="h-10 bg-zinc-900 rounded w-1/2" />
            <div className="flex gap-2">
              <div className="h-12 bg-zinc-900 rounded-xl flex-1" />
              <div className="h-12 bg-zinc-900 rounded-xl w-24" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-14 bg-zinc-900 border border-zinc-800 rounded-lg"
                />
              ))}
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
              <div className="h-4 bg-zinc-800 rounded w-1/4 mb-3" />
              <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="h-8 bg-zinc-800/50 rounded" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile skeleton */}
      <div className="lg:hidden px-3 pt-3 space-y-4">
        <div
          className="rounded-xl bg-zinc-900"
          style={{ aspectRatio: "4 / 3" }}
        />
        <div className="h-6 bg-zinc-900 rounded w-3/4" />
        <div className="h-8 bg-zinc-900 rounded w-1/3" />
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-14 bg-zinc-900 border border-zinc-800 rounded-lg"
            />
          ))}
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-8 bg-zinc-800/50 rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}
