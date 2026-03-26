"use client";

import { Navigation } from "lucide-react";
import { SectionTitle, Button } from "@/app/components/ui";
import {
  MAPS_COORDINATES,
  STORE_ADDRESS,
  GOOGLE_MAPS_EMBED_URL,
  STORE_FACADE_IMAGE,
} from "../../../data";

export default function Location() {
  const handleGoogleMaps = () => {
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${MAPS_COORDINATES}`
    );
  };

  return (
    <section
      id="localizacao"
      className="py-20 bg-gradient-to-b from-gray-900 to-black"
    >
      <div className="container mx-auto px-4">
        <SectionTitle title="Venha conhecer sua" highlight="nova máquina" />
        <p className="text-xl text-gray-400 text-center -mt-12 mb-16">
          Estamos em Campo Grande - MS, venha nos conhecer!
        </p>

        <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Map */}
          <div className="bg-gray-900 p-4 rounded-2xl border border-gray-800 hover:border-green-500 transition-all duration-500">
            <div className="relative h-96 rounded-xl overflow-hidden">
              <iframe
                src={GOOGLE_MAPS_EMBED_URL}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                className="transition-all duration-500"
                title="Localização Sema Veículos"
              />
            </div>
            <div className="text-white mt-4">Endereço: {STORE_ADDRESS}</div>
          </div>

          {/* Store Photo - Maior */}
          <div className="space-y-6">
            <div className="relative h-96 rounded-2xl overflow-hidden border border-gray-800 hover:border-green-500 transition-all duration-500 group">
              <img
                src={STORE_FACADE_IMAGE}
                alt="Fachada Sema Veículos"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6">
                <h3 className="text-3xl font-bold mb-1">Nossa Loja</h3>
                <p className="text-gray-300 text-lg">Campo Grande - MS</p>
              </div>
            </div>

            {/* Botão Ver Rota */}
            <Button
              onClick={handleGoogleMaps}
              variant="secondary"
              fullWidth
              size="lg"
              icon={<Navigation size={24} />}
              className="font-bold"
            >
              Ver Rota no Google Maps
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
