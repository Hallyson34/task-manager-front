"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Calendar,
  Gauge,
  Cog,
  Fuel,
  Star,
  AlertCircle,
  CarFront,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

/* ================================================================
   Types
   ================================================================ */

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  name?: string;
  version?: string;
  yearModel: number;
  price: number | string;
  mileage?: number | null;
  color?: string;
  fuelType?: string;
  transmission?: string;
  category?: string;
  style?: string;
  cylinderCapacity?: string;
  slug: string;
  images: string[];
  highlights?: string;
  active: boolean;
  sold: boolean;
  featured: boolean;
  viewCount: number;
}

interface FeaturedSliderProps {
  type: "car" | "motorcycle";
  whatsappNumber: string;
  prefetchedVehicles?: Vehicle[];
}

/* ================================================================
   Helpers
   ================================================================ */

const fmtPrice = (v: number | string) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(typeof v === "string" ? parseFloat(v) : v);

const fmtNumber = (n: number) => new Intl.NumberFormat("pt-BR").format(n);

/* ================================================================
   Spec Pill (on image)
   ================================================================ */

function SpecPill({
  icon,
  children,
  className = "",
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`
        bg-black/70 backdrop-blur-sm text-white text-xs
        px-2.5 py-1 rounded-md flex items-center gap-1.5
        ${className}
      `}
    >
      <span className="text-green-500">{icon}</span>
      {children}
    </span>
  );
}

/* ================================================================
   Featured Card
   ================================================================ */

function FeaturedCard({
  vehicle,
  type,
  whatsappNumber,
}: {
  vehicle: Vehicle;
  type: "car" | "motorcycle";
  whatsappNumber: string;
}) {
  const [imageLoaded, setImageLoaded] = useState(false);

  const detailLink =
    type === "car" ? `/carros/${vehicle.slug}` : `/motos/${vehicle.slug}`;
  const price = fmtPrice(vehicle.price);
  const image = vehicle.images?.[0] || "/logo.png";

  const displayTitle =
    vehicle.name?.trim() ||
    `${vehicle.brand} ${vehicle.model}`.trim();
  const showVersionLine = !vehicle.name?.trim() && vehicle.version;

  const waMsg = encodeURIComponent(
    `Olá! Vi ${type === "car" ? "o" : "a"} ${displayTitle} ${vehicle.yearModel} em destaque no site e tenho interesse!`,
  );
  const waUrl = `https://wa.me/${whatsappNumber}?text=${waMsg}`;

  return (
    <div className="group relative flex h-full w-[280px] shrink-0 flex-col sm:w-[320px] lg:w-[360px] rounded-xl border border-zinc-800/50 bg-zinc-900/60 overflow-hidden transition-all duration-300 hover:border-green-500/40 hover:shadow-xl hover:shadow-green-500/10">
      <Link
        href={detailLink}
        className="relative block shrink-0 cursor-pointer overflow-hidden"
      >
        <div className="relative aspect-[4/3] bg-zinc-950">
          {!imageLoaded && (
            <div className="absolute inset-0 bg-zinc-900 animate-pulse" />
          )}
          <Image
            src={image}
            alt={displayTitle}
            fill
            className="object-contain transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 260px, (max-width: 1024px) 300px, 340px"
            onLoad={() => setImageLoaded(true)}
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-zinc-950/90 to-transparent" />

          <div className="absolute top-3 left-3 z-10 flex gap-2">
            {vehicle.featured && (
              <span className="flex items-center gap-1 rounded-md bg-green-500 px-2.5 py-1 text-xs font-bold text-black shadow-sm">
                <Star size={11} fill="currentColor" />
                DESTAQUE
              </span>
            )}
            {vehicle.sold && (
              <span className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
                VENDIDO
              </span>
            )}
          </div>

          <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap gap-2">
            <SpecPill icon={<Calendar size={13} />}>
              {vehicle.yearModel}
            </SpecPill>
            {vehicle.transmission && (
              <SpecPill icon={<Cog size={13} />}>
                {vehicle.transmission}
              </SpecPill>
            )}
            {vehicle.mileage != null && vehicle.mileage > 0 && (
              <SpecPill icon={<Gauge size={13} />}>
                {fmtNumber(vehicle.mileage)} km
              </SpecPill>
            )}
            {vehicle.fuelType && (
              <SpecPill icon={<Fuel size={13} />} className="hidden sm:flex">
                {vehicle.fuelType}
              </SpecPill>
            )}
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="space-y-2">
          <Link href={detailLink} className="block cursor-pointer">
            <h3 className="line-clamp-2 text-base font-bold leading-tight text-white transition-colors group-hover:text-green-500 sm:text-lg">
              {displayTitle}
            </h3>
            {showVersionLine ? (
              <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500">
                {vehicle.version}
              </p>
            ) : null}
          </Link>
          {vehicle.highlights ? (
            <p className="line-clamp-2 text-xs text-green-500/70">
              {vehicle.highlights}
            </p>
          ) : null}
        </div>

        <p className="mt-auto pt-3 text-xl font-extrabold text-green-500 sm:text-2xl">
          {price}
        </p>

        <div className="mt-3 flex gap-2">
          <Link
            href={detailLink}
            className="
              flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg
              bg-green-600 py-3 text-sm font-bold text-white shadow-lg shadow-green-600/20
              transition-colors hover:bg-green-500 active:bg-green-700
            "
          >
            Ver detalhes
            <ArrowRight size={15} />
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Falar pelo WhatsApp"
            className="
              flex cursor-pointer items-center justify-center rounded-lg border border-green-500/20
              bg-green-500/10 px-4 text-green-400 transition-all
              hover:border-green-500/30 hover:bg-green-500/20
            "
          >
            <FaWhatsapp size={19} />
          </a>
        </div>
      </div>
    </div>
  );
}

/* ================================================================
   Skeleton Card
   ================================================================ */

function FeaturedCardSkeleton({ index }: { index: number }) {
  return (
    <div
      className="flex h-full w-[280px] shrink-0 flex-col rounded-xl border border-zinc-800/50 bg-zinc-900/60 animate-pulse sm:w-[320px] lg:w-[360px]"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="aspect-[4/3] shrink-0 bg-zinc-900" />
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="space-y-2">
          <div className="h-5 w-3/4 rounded bg-zinc-800" />
          <div className="h-3.5 w-1/2 rounded bg-zinc-800" />
        </div>
        <div className="mt-auto pt-3 h-7 w-2/5 rounded bg-zinc-800" />
        <div className="mt-3 h-11 rounded-lg bg-zinc-800" />
      </div>
    </div>
  );
}

/* ================================================================
   Slider Arrow
   ================================================================ */

function SliderNav({
  direction,
  onClick,
  disabled,
}: {
  direction: "left" | "right";
  onClick: () => void;
  disabled: boolean;
}) {
  const pos =
    direction === "left" ? "left-0 sm:-left-2" : "right-0 sm:-right-2";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "left" ? "Anterior" : "Próximo"}
      disabled={disabled}
      className={`
        absolute ${pos} top-1/2 -translate-y-1/2 z-20
        w-10 h-10 rounded-full
        flex items-center justify-center
        transition-all duration-200 cursor-pointer
        ${
          disabled
            ? "bg-zinc-800/60 text-zinc-600 cursor-not-allowed"
            : "bg-green-600 text-white hover:bg-green-500 active:scale-95 shadow-lg shadow-green-600/30"
        }
      `}
    >
      {direction === "left" ? (
        <ChevronLeft size={20} />
      ) : (
        <ChevronRight size={20} />
      )}
    </button>
  );
}

/* ================================================================
   Empty State
   ================================================================ */

function EmptyState({ type }: { type: "car" | "motorcycle" }) {
  const listingHref = type === "car" ? "/carros" : "/motos";
  const label = type === "car" ? "carros" : "motos";

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="bg-zinc-900/80 border border-zinc-800/50 p-5 rounded-2xl mb-5">
        <CarFront size={36} className="text-zinc-600" />
      </div>
      <h3 className="text-lg font-semibold text-zinc-300 mb-1">
        Nenhum destaque no momento
      </h3>
      <p className="text-sm text-zinc-500 max-w-sm mb-5">
        {`Estamos preparando novos ${label} especiais para você. Enquanto isso, confira todo o nosso estoque disponível.`}
      </p>
      <Link
        href={listingHref}
        className="
          inline-flex items-center gap-2
          bg-green-600 hover:bg-green-500 active:bg-green-700
          text-white font-bold px-5 py-2.5 rounded-lg
          transition-colors shadow-lg shadow-green-600/20
          cursor-pointer text-sm
        "
      >
        Ver estoque completo
        <ArrowRight size={15} />
      </Link>
    </div>
  );
}

/* ================================================================
   Error State
   ================================================================ */

function ErrorState({
  type,
  onRetry,
}: {
  type: "car" | "motorcycle";
  onRetry: () => void;
}) {
  const listingHref = type === "car" ? "/carros" : "/motos";
  const label = type === "car" ? "carros" : "motos";

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="bg-red-500/10 border border-red-500/20 p-5 rounded-2xl mb-5">
        <AlertCircle size={32} className="text-red-400" />
      </div>
      <h3 className="text-lg font-semibold text-zinc-300 mb-1">
        Ops, algo deu errado
      </h3>
      <p className="text-sm text-zinc-500 max-w-sm mb-5">
        Não conseguimos carregar os {label} em destaque. Tente novamente ou
        acesse o estoque completo.
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="
            inline-flex items-center gap-2
            border border-zinc-700 bg-zinc-800/60 text-zinc-200
            font-medium px-4 py-2 rounded-lg
            hover:bg-zinc-800 hover:text-white hover:border-zinc-600
            transition-all cursor-pointer text-sm
          "
        >
          Tentar novamente
        </button>
        <Link
          href={listingHref}
          className="inline-flex items-center gap-2 text-sm text-green-500 hover:text-green-400 font-medium cursor-pointer"
        >
          Ver estoque
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

/* ================================================================
   Main Slider Component
   ================================================================ */

export default function FeaturedSlider({
  type,
  whatsappNumber,
  prefetchedVehicles,
}: FeaturedSliderProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const apiEndpoint = type === "car" ? "/api/cars" : "/api/motorcycles";
  const listingHref = type === "car" ? "/carros" : "/motos";

  /* --- Fetch base (sem filtros de marca/modelo na API) --- */
  const fetchVehicles = useCallback(async () => {
    try {
      setIsLoading(true);
      setHasError(false);
      const params = new URLSearchParams({
        featured: "true",
        active: "true",
        limit: "10",
        sortBy: "createdAt",
        sortOrder: "desc",
      });
      const res = await fetch(`${apiEndpoint}?${params.toString()}`);
      if (!res.ok) throw new Error("Fetch failed");
      const data = await res.json();
      setVehicles(data.data || []);
    } catch (err) {
      console.error(`Error fetching featured ${type}s:`, err);
      setHasError(true);
      setVehicles([]);
    } finally {
      setIsLoading(false);
    }
  }, [apiEndpoint, type]);

  useEffect(() => {
    if (prefetchedVehicles !== undefined) {
      setVehicles(prefetchedVehicles);
      setIsLoading(false);
      setHasError(false);
      return;
    }
    void fetchVehicles();
  }, [prefetchedVehicles, fetchVehicles]);
  const filteredVehicles = vehicles;

  /* --- Scroll boundaries (epsilon p/ subpixel; maxScroll<=0 = tudo visível) --- */
  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const maxScroll = Math.max(0, scrollWidth - clientWidth);
    if (maxScroll <= 1) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    const eps = 2;
    setCanScrollLeft(scrollLeft > eps);
    setCanScrollRight(scrollLeft < maxScroll - eps);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const run = () => requestAnimationFrame(() => checkScroll());
    run();
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    const ro = new ResizeObserver(run);
    ro.observe(el);
    const inner = el.firstElementChild;
    if (inner) ro.observe(inner);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
      ro.disconnect();
    };
  }, [checkScroll, filteredVehicles, isLoading]);

  const scroll = useCallback((direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const firstItem = el.querySelector("[data-slider-item]");
    const cardWidth = firstItem?.getBoundingClientRect().width ?? 280;
    const amount = (cardWidth + 24) * (direction === "left" ? -1 : 1);
    el.scrollBy({ left: amount, behavior: "smooth" });
  }, []);

  /* --- States --- */
  const showSlider = !hasError && (isLoading || vehicles.length > 0);

  return (
    <>
      {hasError && !isLoading && (
        <ErrorState type={type} onRetry={fetchVehicles} />
      )}

      {!hasError && !isLoading && filteredVehicles.length === 0 && (
        <EmptyState type={type} />
      )}

      {showSlider && (
        <div className="relative">
          {/* Fade edges */}
          {canScrollLeft && (
            <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-16 bg-gradient-to-r from-black to-transparent" />
          )}
          {canScrollRight && (
            <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-16 bg-gradient-to-l from-black to-transparent" />
          )}

          {/* Cards track */}
          <div
            ref={scrollRef}
            className="overflow-x-auto scroll-smooth px-4 pb-4 sm:px-6 md:px-8 lg:px-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{
              scrollSnapType: "x mandatory",
            }}
          >
            <div className="flex w-max min-w-full items-stretch justify-start gap-6 md:gap-7">
              {isLoading &&
                Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    data-slider-item
                    className="shrink-0 snap-start"
                    style={{ scrollSnapAlign: "start" }}
                  >
                    <FeaturedCardSkeleton index={i} />
                  </div>
                ))}

              {!isLoading &&
                filteredVehicles.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    data-slider-item
                    className="shrink-0 snap-start"
                    style={{ scrollSnapAlign: "start" }}
                  >
                    <FeaturedCard
                      vehicle={vehicle}
                      type={type}
                      whatsappNumber={whatsappNumber}
                    />
                  </div>
                ))}
            </div>
          </div>

          {/* Nav arrows */}
          {!isLoading && filteredVehicles.length > 3 && (
            <>
              <SliderNav
                direction="left"
                onClick={() => scroll("left")}
                disabled={!canScrollLeft}
              />
              <SliderNav
                direction="right"
                onClick={() => scroll("right")}
                disabled={!canScrollRight}
              />
            </>
          )}

          {/* Link to full listing */}
          {!isLoading && filteredVehicles.length > 0 && (
            <div className="text-center mt-10">
              <Link
                href={listingHref}
                className="
                  inline-flex items-center gap-2
                  text-base text-lg text-green-500 hover:text-green-400
                  transition-colors cursor-pointer
                "
              >
                Ver todo o estoque de {type === "car" ? "carros" : "motos"}
                <span
                  className="inline-flex shrink-0 animate-nudge-x motion-reduce:animate-none"
                  aria-hidden
                >
                  <ArrowRight size={18} />
                </span>
              </Link>
            </div>
          )}
        </div>
      )}
    </>
  );
}
