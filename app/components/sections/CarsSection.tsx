"use client";

import { SectionTitle } from "@/app/components/ui";
import FeaturedSlider, {
  type Vehicle,
} from "../vehicles/FeaturedSlider";
import { useVehicleCatalog } from "@/contexts/VehicleCatalogContext";

const WHATSAPP_NUMBER = "5567999999999";

export default function CarsSection() {
  const { isReady, hasFeaturedCars, featuredCars } = useVehicleCatalog();

  if (!isReady || !hasFeaturedCars) return null;

  return (
    <section id="destaques" className="py-20 bg-black">
      <div className="container mx-auto px-4">
        <SectionTitle
          title="Destaques da Sema:"
          highlight="Carros"
          subtitle="SUVs, Sedans e Hatches prontos para sua garagem"
        />
        <div className="max-w-7xl mx-auto">
          <FeaturedSlider
            type="car"
            whatsappNumber={WHATSAPP_NUMBER}
            prefetchedVehicles={featuredCars as Vehicle[]}
          />
        </div>
      </div>
    </section>
  );
}
