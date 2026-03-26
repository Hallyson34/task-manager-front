import { Shield, Wrench, DollarSign } from "lucide-react";
import { SectionTitle, FeatureCard } from "@/app/components/ui";
import { Feature } from "../../../types";

const features: Feature[] = [
  {
    icon: Shield,
    title: "Veículos Periciados",
    description:
      "Garantia de procedência. Nada de leilão ou sinistro escondido.",
  },
  {
    icon: Wrench,
    title: "Revisados e conferidos",
    description:
      "Cada veículo passa por revisão e conferência antes da venda.",
  },
  {
    icon: DollarSign,
    title: "Financiamento Facilitado",
    description: "As melhores taxas do mercado. Aprovamos seu crédito rápido.",
  },
];

export default function Features() {
  return (
    <section
      id="credibilidade"
      className="py-20 bg-gradient-to-b from-black to-gray-900"
    >
      <div className="container mx-auto px-4">
        <SectionTitle title="Compra" highlight="Segura e Transparente" />

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
