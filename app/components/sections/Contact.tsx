"use client";

import { Phone, Instagram } from "lucide-react";
import { SectionTitle, Button } from "@/app/components/ui";
import { useWhatsApp } from "../../../hooks";
import { PHONE_NUMBER } from "../../../data";
import InstagramEmbed from "../ui/InstagramEmbed";
import { FaWhatsapp } from "react-icons/fa";

export default function ContactSection() {
  const handleWhatsApp = useWhatsApp();

  const handleCall = () => {
    window.open(`tel:${PHONE_NUMBER}`);
  };

  const handleInstagram = () => {
    const url = "https://www.instagram.com/semaveiculos/";
    const newWindow = window.open(url, "_blank", "noopener,noreferrer");
    if (newWindow) newWindow.opener = null;
  };

  return (
    <section id="contato" className="py-20 bg-black">
      <div className="container mx-auto px-4">
        <SectionTitle title="Entre em" highlight="Contato" />
        <p className="text-xl text-gray-400 text-center -mt-12 mb-16">
          Estamos prontos para te atender da melhor forma possível
        </p>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12 max-w-6xl mx-auto">
          {/* Coluna Esquerda - Botões de Contato */}
          <div className="space-y-6">
            {/* WhatsApp */}
            <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800 hover:border-green-500 transition-all duration-500 hover:shadow-xl hover:shadow-green-500/20">
              <div className="flex items-center gap-4 mb-6">
                <div className="bg-green-500/10 p-4 rounded-xl">
                  <FaWhatsapp size={32} className="text-green-500" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">WhatsApp</h3>
                  <p className="text-gray-400">Resposta rápida e direta</p>
                </div>
              </div>
              <Button
                onClick={() => handleWhatsApp()}
                fullWidth
                size="lg"
                icon={<FaWhatsapp size={20} />}
                className="font-bold"
              >
                Conversar no WhatsApp
              </Button>
            </div>

            {/* Telefone */}
            <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800 hover:border-green-500 transition-all duration-500 hover:shadow-xl hover:shadow-green-500/20">
              <div className="flex items-center gap-4 mb-6">
                <div className="bg-green-500/10 p-4 rounded-xl">
                  <Phone size={32} className="text-green-500" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">Telefone</h3>
                  <p className="text-gray-400">Ligue agora mesmo</p>
                </div>
              </div>
              <Button
                onClick={handleCall}
                variant="secondary"
                fullWidth
                size="lg"
                icon={<Phone size={20} />}
                className="font-bold"
              >
                Ligar para a Loja
              </Button>
            </div>

            {/* Instagram */}
            <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800 hover:border-green-500 transition-all duration-500 hover:shadow-xl hover:shadow-green-500/20">
              <div className="flex items-center gap-4 mb-6">
                <div className="bg-green-500/10 p-4 rounded-xl">
                  <Instagram size={32} className="text-green-500" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">Instagram</h3>
                  <p className="text-gray-400">Acompanhe as novidades</p>
                </div>
              </div>
              <Button
                onClick={handleInstagram}
                variant="secondary"
                fullWidth
                size="lg"
                icon={<Instagram size={20} />}
                className="font-bold"
              >
                Seguir no Instagram
              </Button>
            </div>
          </div>

          {/* Coluna Direita - Instagram Feed */}
          <div className="bg-gray-900/50 p-4 md:p-6 rounded-2xl border border-gray-800">
            <h3 className="text-2xl font-bold mb-6 text-center">
              Últimas Postagens
            </h3>
            <InstagramEmbed />
          </div>
        </div>
      </div>
    </section>
  );
}
