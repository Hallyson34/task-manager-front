import { Feature } from "../../../types";

interface FeatureCardProps {
  feature: Feature;
  index?: number;
}

export default function FeatureCard({ feature, index = 0 }: FeatureCardProps) {
  const Icon = feature.icon;

  return (
    <div
      className="group bg-gray-800/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-700 hover:border-green-500 transition-all duration-500 hover:shadow-xl hover:shadow-green-500/20 transform hover:-translate-y-2 animate-fade-in-up"
      style={{ animationDelay: `${index * 150}ms` }}
    >
      <div className="w-16 h-16 bg-green-500/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-green-500 transition-all duration-500 group-hover:scale-110">
        <Icon
          className="text-green-500 group-hover:text-black transition-colors duration-500"
          size={32}
        />
      </div>
      <h3 className="text-2xl font-bold mb-4 group-hover:text-green-500 transition">
        {feature.title}
      </h3>
      <p className="text-gray-400 leading-relaxed">{feature.description}</p>
    </div>
  );
}