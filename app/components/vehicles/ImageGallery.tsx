"use client";

import {
  useState,
  useCallback,
  useEffect,
  useRef,
  createContext,
  useContext,
} from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, Expand } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Shared gallery context – keeps lightbox & inline gallery in sync  */
/* ------------------------------------------------------------------ */
interface GalleryContextValue {
  index: number;
  setIndex: (i: number) => void;
  total: number;
  images: string[];
  lightboxOpen: boolean;
  openLightbox: () => void;
  closeLightbox: () => void;
}

const GalleryCtx = createContext<GalleryContextValue | null>(null);

function useGallery() {
  const ctx = useContext(GalleryCtx);
  if (!ctx) throw new Error("useGallery must be inside GalleryProvider");
  return ctx;
}

/* ------------------------------------------------------------------ */
/*  Navigation arrows                                                  */
/* ------------------------------------------------------------------ */
function NavArrow({
  direction,
  onClick,
  disabled,
  size = "sm",
}: {
  direction: "left" | "right";
  onClick: () => void;
  disabled: boolean;
  size?: "sm" | "lg";
}) {
  const dim = size === "lg" ? "w-11 h-11" : "w-8 h-8";
  const iconSize = size === "lg" ? 22 : 16;
  const pos = direction === "left" ? "left-3" : "right-3";

  return (
    <button
      type="button"
      aria-label={direction === "left" ? "Imagem anterior" : "Próxima imagem"}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      disabled={disabled}
      className={`
        absolute top-1/2 -translate-y-1/2 ${pos} ${dim}
        rounded-full bg-black/60 backdrop-blur-sm
        hover:bg-green-600/80 active:scale-95
        flex items-center justify-center text-white
        transition-all duration-200 cursor-pointer
        disabled:opacity-0 disabled:pointer-events-none z-20
      `}
    >
      {direction === "left" ? (
        <ChevronLeft size={iconSize} />
      ) : (
        <ChevronRight size={iconSize} />
      )}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Fullscreen lightbox                                                */
/* ------------------------------------------------------------------ */
function Lightbox() {
  const { images, index, setIndex, total, lightboxOpen, closeLightbox } =
    useGallery();

  const next = useCallback(
    () => setIndex(Math.min(index + 1, total - 1)),
    [index, total, setIndex],
  );
  const prev = useCallback(
    () => setIndex(Math.max(index - 1, 0)),
    [index, setIndex],
  );

  /* Keyboard nav */
  useEffect(() => {
    if (!lightboxOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "Escape") closeLightbox();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightboxOpen, next, prev, closeLightbox]);

  /* Lock body scroll */
  useEffect(() => {
    if (lightboxOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [lightboxOpen]);

  /* Touch swipe */
  const startX = useRef(0);
  const dragging = useRef(false);

  if (!lightboxOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Galeria em tela cheia"
    >
      {/* Backdrop – click outside to close */}
      <div
        className="absolute inset-0 bg-black/95 backdrop-blur-md"
        onClick={closeLightbox}
      />

      {/* Close button */}
      <button
        type="button"
        onClick={closeLightbox}
        aria-label="Fechar galeria"
        className="
          absolute top-4 right-4 z-30
          w-10 h-10 rounded-full bg-white/10 hover:bg-white/20
          flex items-center justify-center text-white
          transition-colors cursor-pointer
        "
      >
        <X size={20} />
      </button>

      {/* Counter */}
      <span className="absolute top-5 left-5 z-30 text-white/70 text-sm font-medium tabular-nums">
        {index + 1} / {total}
      </span>

      {/* Arrows */}
      {total > 1 && (
        <>
          <NavArrow
            direction="left"
            onClick={prev}
            disabled={index === 0}
            size="lg"
          />
          <NavArrow
            direction="right"
            onClick={next}
            disabled={index === total - 1}
            size="lg"
          />
        </>
      )}

      {/* Image */}
      <div
        className="relative w-full h-full max-w-[90vw] max-h-[85vh] mx-auto z-20 pointer-events-none select-none"
        onTouchStart={(e) => {
          dragging.current = true;
          startX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (!dragging.current) return;
          dragging.current = false;
          const diff = e.changedTouches[0].clientX - startX.current;
          if (Math.abs(diff) > 50) {
            diff < 0 ? next() : prev();
          }
        }}
      >
        <Image
          key={index}
          src={images[index]}
          alt={`Imagem ${index + 1} de ${total}`}
          fill
          className="object-contain drop-shadow-2xl pointer-events-none"
          unoptimized
          quality={100}
          sizes="90vw"
          priority
        />
      </div>

      {/* Thumbnail strip */}
      {total > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex gap-1.5 max-w-[90vw] overflow-x-auto px-2 py-1.5 rounded-lg bg-black/50 backdrop-blur-sm">
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              className={`
                relative flex-shrink-0 w-14 h-10 rounded overflow-hidden
                transition-all duration-200 cursor-pointer
                ${
                  i === index
                    ? "ring-2 ring-green-500 opacity-100 scale-105"
                    : "opacity-40 hover:opacity-70"
                }
              `}
            >
              <Image
                src={img}
                alt=""
                fill
                className="object-contain bg-black"
                sizes="56px"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main gallery component (inline)                                    */
/* ------------------------------------------------------------------ */
interface ImageGalleryProps {
  images: string[];
  alt: string;
}

export function ImageGallery({ images, alt }: ImageGalleryProps) {
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [preloaded, setPreloaded] = useState<Set<number>>(new Set([0, 1]));
  const thumbRef = useRef<HTMLDivElement>(null);

  /* Touch state */
  const [dragging, setDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [tx, setTx] = useState(0);

  const imgs = images.length > 0 ? images : ["/logo.png"];
  const total = imgs.length;

  /* Navigation helpers */
  const preload = useCallback(
    (i: number) => {
      if (i >= 0 && i < total && !preloaded.has(i))
        setPreloaded((prev) => new Set(prev).add(i));
    },
    [total, preloaded],
  );

  const go = useCallback(
    (i: number) => {
      const clamped = Math.max(0, Math.min(i, total - 1));
      setIndex(clamped);
      preload(clamped);
      preload(clamped + 1);
      preload(clamped - 1);
    },
    [total, preload],
  );

  const next = useCallback(() => go(index + 1), [index, go]);
  const prev = useCallback(() => go(index - 1), [index, go]);

  /* Keyboard navigation (only when lightbox is NOT open) */
  useEffect(() => {
    if (lightboxOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [next, prev, lightboxOpen]);

  /* Auto-scroll thumbnails into view */
  useEffect(() => {
    (thumbRef.current?.children[index] as HTMLElement)?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [index]);

  /* Touch handlers (mobile swipe) */
  const onTouchStart = (e: React.TouchEvent) => {
    setDragging(true);
    setStartX(e.touches[0].clientX);
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (dragging) setTx(e.touches[0].clientX - startX);
  };
  const onTouchEnd = () => {
    if (!dragging) return;
    setDragging(false);
    if (Math.abs(tx) > 60) {
      tx < 0 ? next() : prev();
    }
    setTx(0);
  };

  /* Context value — shared with lightbox */
  const ctx: GalleryContextValue = {
    index,
    setIndex: go,
    total,
    images: imgs,
    lightboxOpen,
    openLightbox: () => setLightboxOpen(true),
    closeLightbox: () => setLightboxOpen(false),
  };

  return (
    <GalleryCtx.Provider value={ctx}>
      <Lightbox />

      {/* ========== DESKTOP ========== */}
      <div className="hidden lg:flex flex-col gap-1.5">
        {/* Main image */}
        <div
          className="relative w-full rounded-xl overflow-hidden bg-zinc-950 select-none group cursor-pointer"
          style={{ aspectRatio: "4 / 3" }}
          onClick={() => setLightboxOpen(true)}
        >
          {preloaded.has(index) || index === 0 ? (
            <Image
              key={index}
              src={imgs[index]}
              alt={`${alt} – ${index + 1}`}
              fill
              className="object-contain transition-opacity duration-300"
              unoptimized
              quality={100}
              sizes="(min-width: 1280px) 560px, 460px"
              priority={index === 0}
            />
          ) : (
            <div className="w-full h-full bg-zinc-900 animate-pulse" />
          )}

          {/* Arrows */}
          {total > 1 && (
            <>
              <NavArrow
                direction="left"
                onClick={prev}
                disabled={index === 0}
              />
              <NavArrow
                direction="right"
                onClick={next}
                disabled={index === total - 1}
              />
            </>
          )}

          {/* Counter badge */}
          <span className="absolute bottom-2.5 left-2.5 bg-black/70 backdrop-blur-sm text-white/90 text-[11px] px-2.5 py-1 rounded-md font-medium z-10 tabular-nums">
            {index + 1}/{total}
          </span>

          {/* Expand hint */}
          <span className="absolute bottom-2.5 right-2.5 bg-black/70 backdrop-blur-sm text-white/70 p-1.5 rounded-md z-10 opacity-0 group-hover:opacity-100 transition-opacity">
            <Expand size={14} />
          </span>
        </div>

        {/* Thumbnail strip */}
        {total > 1 && (
          <div className="flex gap-1">
            {imgs.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                className={`
                  relative flex-shrink-0 rounded-md overflow-hidden
                  transition-all duration-200 cursor-pointer
                  ${
                    index === i
                      ? "ring-2 ring-green-500 ring-offset-1 ring-offset-black opacity-100"
                      : "opacity-40 hover:opacity-75"
                  }
                `}
                style={{ width: "60px", height: "45px" }}
              >
                <Image
                  src={img}
                  alt=""
                  fill
                  className="object-contain bg-zinc-950"
                  sizes="60px"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ========== MOBILE ========== */}
      <div className="flex flex-col gap-1.5 lg:hidden">
        {/* Swipeable main image */}
        <div
          className="relative w-full rounded-xl overflow-hidden bg-zinc-950 select-none cursor-grab active:cursor-grabbing"
          style={{ aspectRatio: "4 / 3" }}
          onClick={() => {
            if (!dragging && Math.abs(tx) < 5) setLightboxOpen(true);
          }}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <div
            className="flex h-full"
            style={{
              transform: `translateX(calc(-${index * 100}% + ${dragging ? tx : 0}px))`,
              transition: dragging ? "none" : "transform 0.3s ease-out",
            }}
          >
            {imgs.map((img, i) => (
              <div key={i} className="min-w-full h-full relative flex-shrink-0">
                {preloaded.has(i) || i === 0 ? (
                  <Image
                    src={img}
                    alt={`${alt} – ${i + 1}`}
                    fill
                    className="object-contain"
                    unoptimized
                    quality={100}
                    sizes="100vw"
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
          {total > 1 && (
            <>
              <NavArrow
                direction="left"
                onClick={prev}
                disabled={index === 0}
              />
              <NavArrow
                direction="right"
                onClick={next}
                disabled={index === total - 1}
              />
            </>
          )}

          {/* Counter */}
          <span className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-sm text-white/90 text-[11px] px-2.5 py-1 rounded-md font-medium z-10 pointer-events-none tabular-nums">
            {index + 1}/{total}
          </span>

          {/* Expand hint */}
          <span className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-sm text-white/70 p-1.5 rounded-md z-10 pointer-events-none">
            <Expand size={12} />
          </span>
        </div>

        {/* Thumbnails */}
        {total > 1 && (
          <div
            ref={thumbRef}
            className="flex gap-1 overflow-x-auto pb-0.5"
            style={{ scrollbarWidth: "none" }}
          >
            {imgs.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                className={`
                  relative flex-shrink-0 w-14 h-10 sm:w-16 sm:h-12 rounded-md overflow-hidden
                  transition-all duration-200 cursor-pointer
                  ${
                    index === i
                      ? "ring-2 ring-green-500 opacity-100"
                      : "opacity-40 hover:opacity-75"
                  }
                `}
              >
                <Image
                  src={img}
                  alt=""
                  fill
                  className="object-contain bg-zinc-950"
                  sizes="64px"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </GalleryCtx.Provider>
  );
}

/* ------------------------------------------------------------------ */
/*  Skeleton                                                           */
/* ------------------------------------------------------------------ */
export function ImageGallerySkeleton() {
  return (
    <div className="flex flex-col gap-1.5 animate-pulse">
      <div
        className="w-full rounded-xl bg-zinc-900"
        style={{ aspectRatio: "4 / 3" }}
      />
      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="rounded-md bg-zinc-900"
            style={{ width: 60, height: 45 }}
          />
        ))}
      </div>
    </div>
  );
}
