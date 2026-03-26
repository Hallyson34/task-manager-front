"use client";

import { useState, useEffect, useCallback } from "react";
import { Vehicle } from "../types";
import { WHATSAPP_NUMBER } from "../data";

export function useScrollY() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return scrollY;
}

export function useScrollToSection() {
  const scrollToSection = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return scrollToSection;
}

export function useWhatsApp(phoneNumber: string = WHATSAPP_NUMBER) {
  const handleWhatsApp = useCallback(
    (vehicle?: Vehicle | null) => {
      const message = vehicle
        ? `Olá, tenho interesse no ${vehicle.model}${vehicle.year ? ` ${vehicle.year}` : ""} que vi no site`
        : "Olá, gostaria de saber mais sobre os veículos disponíveis";
      window.open(
        `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`,
        "_blank"
      );
    },
    [phoneNumber]
  );

  return handleWhatsApp;
}

export function useCarousel<T>(items: T[]) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const next = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  }, [items.length]);

  const prev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  const goTo = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  return { currentIndex, next, prev, goTo };
}

export function useMobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);
  const close = useCallback(() => setIsOpen(false), []);
  const open = useCallback(() => setIsOpen(true), []);

  return { isOpen, toggle, close, open };
}

export { useCarBrandsModels } from "./useCarBrandsModels";
export type { UseCarBrandsModelsResult, ModelCarsData } from "./useCarBrandsModels";

export function useScreenSize() {
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");

  useEffect(() => {
    const checkSize = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setSize("sm");
      } else if (width < 1024) {
        setSize("md");
      } else {
        setSize("lg");
      }
    };

    checkSize();
    window.addEventListener("resize", checkSize);
    return () => window.removeEventListener("resize", checkSize);
  }, []);

  return size;
}
