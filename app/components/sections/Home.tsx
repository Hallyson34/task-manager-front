"use client";

import { ScrollIndicator, Button } from "@/app/components/ui";
import { useWhatsApp } from "../../../hooks";
import { useRouter } from "next/navigation";

export default function Home() {
  const handleWhatsApp = useWhatsApp();
  const router = useRouter();

  const goToCars = () => {
    router.push("/carros");
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background with animated image */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1920&q=80')] bg-cover bg-center animate-slow-zoom" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/50" />
      </div>

      {/* Green Light Effect */}
      <div className="absolute top-32 md:top-32 left-1/2 -translate-x-1/2 w-72 h-80 md:w-96 md:h-96 bg-green-500/70 rounded-full blur-3xl opacity-5 animate-pulse" />

      {/* Content */}
      <div className="container mx-auto px-6 z-10 text-center py-8 md:py-0">
        <h1 className="text-[3rem] sm:text-5xl md:text-7xl font-bold mb-6 md:mb-6 animate-fade-in-up leading-tight">
          Seu próximo automóvel
          <span className="block text-green-500 mt-2 md:mt-2">está aqui</span>
        </h1>
        <p className="text-lg sm:text-xl md:text-2xl text-gray-300 pb-20 md:mb-12 animate-fade-in-up animation-delay-200 max-w-2xl mx-auto font-medium">
          Com procedência e sem dor de cabeça
        </p>
        <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center animate-fade-in-up animation-delay-400 px-2 max-w-md sm:max-w-none mx-auto">
          <Button
            onClick={goToCars}
            size="lg"
            className="animate-pulse-slow text-base sm:text-lg h-14 sm:h-12"
          >
            Ver Carros
          </Button>
          <Button 
            onClick={() => handleWhatsApp()} 
            variant="outline" 
            size="lg"
            className="text-base sm:text-lg h-14 sm:h-12"
          >
            Falar com Consultor
          </Button>
        </div>
      </div>

      <ScrollIndicator />
    </section>
  );
}