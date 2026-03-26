"use client";

import { SectionTitle } from "@/app/components/ui";
import FeaturedSlider, {
  type Vehicle,
} from "../vehicles/FeaturedSlider";
import { useVehicleCatalog } from "@/contexts/VehicleCatalogContext";

const WHATSAPP_NUMBER = "5567999999999";

export default function MotorcyclesSection() {
  const { isReady, hasFeaturedMotorcycles, featuredMotorcycles } =
    useVehicleCatalog();

  if (!isReady || !hasFeaturedMotorcycles) return null;

  return (
    <section
      id="motorcycles"
      className="py-20 bg-gradient-to-b from-gray-900 to-black"
    >
      <div className="container mx-auto px-4">
        <SectionTitle
          title="Liberdade em"
          highlight="Duas Rodas"
          subtitle="Motos selecionadas para quem exige performance e estilo"
        />
        <div className="max-w-7xl mx-auto">
          <FeaturedSlider
            type="motorcycle"
            whatsappNumber={WHATSAPP_NUMBER}
            prefetchedVehicles={featuredMotorcycles as Vehicle[]}
          />
        </div>
      </div>
    </section>
  );
}
