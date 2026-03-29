"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Gauge,
  Fuel,
  Cog,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface VehicleCardListProps {
  vehicle: {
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
    imagesThumbnails?: string[];
    highlights?: string;
    active: boolean;
    sold: boolean;
    featured: boolean;
    viewCount: number;
  };
  type: "car" | "motorcycle";
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const fmtPrice = (v: number | string) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(typeof v === "string" ? parseFloat(v) : v);

const fmtKm = (n: number) => new Intl.NumberFormat("pt-BR").format(n);

/* ------------------------------------------------------------------ */
/*  Navigation arrow                                                   */
/* ------------------------------------------------------------------ */
function SliderArrow({
  direction,
  onClick,
}: {
  direction: "left" | "right";
  onClick: (e: React.MouseEvent) => void;
}) {
  const pos = direction === "left" ? "left-1.5" : "right-1.5";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "left" ? "Foto anterior" : "Próxima foto"}
      className={`
        absolute top-1/2 -translate-y-1/2 ${pos}
        w-7 h-7 rounded-full
        bg-black/60 backdrop-blur-sm
        hover:bg-green-600/80 active:scale-95
        flex items-center justify-center text-white
        opacity-0 group-hover:opacity-100
        transition-all duration-200 cursor-pointer z-10
      `}
    >
      {direction === "left" ? (
        <ChevronLeft size={15} />
      ) : (
        <ChevronRight size={15} />
      )}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Spec tag pill                                                      */
/* ------------------------------------------------------------------ */
function SpecTag({
  icon,
  children,
}: {
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] bg-zinc-800/80 text-zinc-400 px-2 py-0.5 rounded-md border border-zinc-700/30">
      {icon && <span className="text-green-500/50">{icon}</span>}
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Main card component                                                */
/* ------------------------------------------------------------------ */
export function VehicleCardList({ vehicle, type }: VehicleCardListProps) {
  const router = useRouter();
  const [currentImage, setCurrentImage] = useState(0);
  const [loadedImages, setLoadedImages] = useState<Set<number>>(new Set([0]));
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [translateX, setTranslateX] = useState(0);
  const dragMoved = useRef(false);

  const images = vehicle.images?.length > 0 ? vehicle.images : ["/logo.png"];
  const totalImages = images.length;

  /* --- Navigation --- */
  const preload = useCallback(
    (i: number) => {
      if (i >= 0 && i < totalImages && !loadedImages.has(i))
        setLoadedImages((prev) => new Set(prev).add(i));
    },
    [totalImages, loadedImages],
  );

  const goTo = useCallback(
    (i: number) => {
      const clamped = Math.max(0, Math.min(i, totalImages - 1));
      setCurrentImage(clamped);
      preload(clamped);
      preload(clamped + 1);
      preload(clamped - 1);
    },
    [totalImages, preload],
  );

  /* --- Drag / swipe handlers --- */
  const onDragStart = (clientX: number) => {
    setIsDragging(true);
    setStartX(clientX);
    dragMoved.current = false;
  };

  const onDragMove = (clientX: number) => {
    if (!isDragging) return;
    const diff = clientX - startX;
    if (Math.abs(diff) > 5) dragMoved.current = true;
    setTranslateX(diff);
  };

  const onDragEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (Math.abs(translateX) > 50) {
      if (translateX < 0 && currentImage < totalImages - 1)
        goTo(currentImage + 1);
      else if (translateX > 0 && currentImage > 0) goTo(currentImage - 1);
    }
    setTranslateX(0);
  };

  /* Touch */
  const onTouchStart = (e: React.TouchEvent) =>
    onDragStart(e.touches[0].clientX);
  const onTouchMove = (e: React.TouchEvent) => onDragMove(e.touches[0].clientX);
  const onTouchEnd = () => onDragEnd();

  /* Mouse */
  const onMouseDown = (e: React.MouseEvent) => onDragStart(e.clientX);
  const onMouseMove = (e: React.MouseEvent) => onDragMove(e.clientX);
  const onMouseUp = () => onDragEnd();

  /* --- Formatted values --- */
  const price = fmtPrice(vehicle.price);
  const mileage =
    vehicle.mileage != null && vehicle.mileage > 0
      ? `${fmtKm(vehicle.mileage)} km`
      : null;
  const detailLink =
    type === "car" ? `/carros/${vehicle.slug}` : `/motos/${vehicle.slug}`;

  const displayTitle =
    vehicle.name?.trim() ||
    `${vehicle.brand} ${vehicle.model}`.trim();
  const showVersionLine = !vehicle.name?.trim() && vehicle.version;

  /* --- Arrow click (stop propagation so Link doesn't fire) --- */
  const arrowClick = (e: React.MouseEvent, dir: -1 | 1) => {
    e.preventDefault();
    e.stopPropagation();
    goTo(currentImage + dir);
  };

  const onImageAreaClick = (e: React.MouseEvent) => {
    if (dragMoved.current) {
      e.preventDefault();
      dragMoved.current = false;
      return;
    }
    router.push(detailLink);
  };

  const onImageAreaKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (!dragMoved.current) router.push(detailLink);
  };

  return (
    <div className="group relative bg-zinc-900/60 border border-zinc-800/50 rounded-xl overflow-hidden hover:border-green-500/40 transition-all duration-200 hover:shadow-lg hover:shadow-green-500/5 flex flex-col">
      {/* ═══════════ IMAGE SLIDER (clique na foto = detalhes; setas/dots usam stopPropagation) ═══════════ */}
      <div
        role="link"
        tabIndex={0}
        className="relative aspect-[4/3] overflow-hidden cursor-pointer select-none bg-zinc-950 outline-none focus-visible:ring-2 focus-visible:ring-green-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 rounded-t-xl"
        aria-label={`Ver detalhes: ${displayTitle}`}
        onClick={onImageAreaClick}
        onKeyDown={onImageAreaKeyDown}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        {/* Sliding track */}
        <div
          className="flex h-full"
          style={{
            transform: `translateX(calc(-${currentImage * 100}% + ${isDragging ? translateX : 0}px))`,
            transition: isDragging ? "none" : "transform 0.3s ease-out",
          }}
        >
          {images.map((img, i) => (
            <div key={i} className="min-w-full h-full relative flex-shrink-0">
              {loadedImages.has(i) || i === 0 ? (
                <Image
                  src={img}
                  alt={`${displayTitle} – Foto ${i + 1}`}
                  fill
                  className="object-contain"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  priority={i === 0}
                  loading={i === 0 ? "eager" : "lazy"}
                />
              ) : (
                <div className="w-full h-full bg-zinc-900 animate-pulse" />
              )}
            </div>
          ))}
        </div>

        {/* Arrows */}
        {totalImages > 1 && (
          <>
            {currentImage > 0 && (
              <SliderArrow
                direction="left"
                onClick={(e) => arrowClick(e, -1)}
              />
            )}
            {currentImage < totalImages - 1 && (
              <SliderArrow
                direction="right"
                onClick={(e) => arrowClick(e, 1)}
              />
            )}
          </>
        )}

        {/* Progress dots */}
        {totalImages > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10">
            {images.slice(0, 7).map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Ir para foto ${i + 1}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  goTo(i);
                }}
                className={`
                  h-1.5 rounded-full transition-all duration-200 cursor-pointer
                  ${
                    currentImage === i
                      ? "bg-green-500 w-4"
                      : "bg-white/40 hover:bg-white/70 w-1.5"
                  }
                `}
              />
            ))}
            {totalImages > 7 && (
              <span className="text-white/50 text-[9px] ml-0.5 self-center">
                +{totalImages - 7}
              </span>
            )}
          </div>
        )}

        {/* Top badges */}
        <div className="absolute top-2 left-2 flex gap-1.5 z-10">
          {vehicle.featured && (
            <span className="bg-green-500 text-black text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-0.5 shadow-sm">
              <Star size={9} fill="currentColor" /> DESTAQUE
            </span>
          )}
          {vehicle.sold && (
            <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm">
              VENDIDO
            </span>
          )}
        </div>

        {/* Counter */}
        <span className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm text-white/90 text-[10px] px-2 py-0.5 rounded-md font-medium z-10 tabular-nums pointer-events-none">
          {currentImage + 1}/{totalImages}
        </span>
      </div>

      {/* ═══════════ INFO SECTION ═══════════ */}
      <Link
        href={detailLink}
        onClick={(e) => {
          // Prevent navigation if user was dragging
          if (dragMoved.current) {
            e.preventDefault();
            dragMoved.current = false;
          }
        }}
        className="flex flex-col flex-1 p-3 cursor-pointer"
      >
        {/* Title row */}
        <div className="flex items-start justify-between gap-2 mb-0.5">
          <h3 className="font-bold text-white text-sm leading-tight line-clamp-1">
            {displayTitle}
          </h3>
          <span className="text-[11px] text-zinc-500 whitespace-nowrap flex-shrink-0 tabular-nums">
            {vehicle.yearModel}
          </span>
        </div>

        {/* Version (só se o título não for o nome completo já salvo) */}
        {showVersionLine && (
          <p className="text-[11px] text-zinc-500 line-clamp-1 mb-1.5">
            {vehicle.version}
          </p>
        )}

        {/* Highlights */}
        {vehicle.highlights && (
          <p className="text-[10px] text-green-500/70 line-clamp-1 mb-1.5">
            {vehicle.highlights}
          </p>
        )}

        {/* Spec tags */}
        <div className="flex flex-wrap gap-1 mb-2.5">
          {vehicle.transmission && (
            <SpecTag icon={<Cog size={8} />}>{vehicle.transmission}</SpecTag>
          )}
          {vehicle.fuelType && (
            <SpecTag icon={<Fuel size={8} />}>{vehicle.fuelType}</SpecTag>
          )}
          {type === "motorcycle" && vehicle.cylinderCapacity && (
            <SpecTag icon={<Gauge size={8} />}>
              {vehicle.cylinderCapacity}
            </SpecTag>
          )}
          {vehicle.color && <SpecTag>{vehicle.color}</SpecTag>}
        </div>

        {/* Price + mileage */}
        <div className="mt-auto flex items-end justify-between">
          <div>
            {mileage && (
              <p className="text-[10px] text-zinc-500 tabular-nums">
                {mileage}
              </p>
            )}
            <p className="text-base sm:text-lg font-extrabold text-green-500 leading-tight">
              {price}
            </p>
          </div>
          <span className="text-[10px] text-green-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            Ver detalhes →
          </span>
        </div>
      </Link>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Skeleton                                                           */
/* ------------------------------------------------------------------ */
export function VehicleCardListSkeleton() {
  return (
    <div className="bg-zinc-900/60 border border-zinc-800/50 rounded-xl overflow-hidden flex flex-col animate-pulse">
      <div className="aspect-[4/3] bg-zinc-900" />
      <div className="p-3 flex flex-col gap-2">
        <div className="flex justify-between">
          <div className="h-4 bg-zinc-800 rounded w-3/4" />
          <div className="h-3 bg-zinc-800 rounded w-10" />
        </div>
        <div className="h-3 bg-zinc-800 rounded w-1/2" />
        <div className="flex gap-1 mt-1">
          <div className="h-4 bg-zinc-800 rounded w-14" />
          <div className="h-4 bg-zinc-800 rounded w-12" />
          <div className="h-4 bg-zinc-800 rounded w-10" />
        </div>
        <div className="mt-2">
          <div className="h-3 bg-zinc-800 rounded w-16 mb-1" />
          <div className="h-5 bg-zinc-800 rounded w-24" />
        </div>
      </div>
    </div>
  );
}
