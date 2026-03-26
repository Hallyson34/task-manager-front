"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Car, Bike } from "lucide-react";
import { ImageGallery } from "@/app/components/vehicles/ImageGallery";
import { VehicleDetailSkeleton, VehicleDetailShell } from "@/app/components/vehicles/VehicleDetailShell";

const WHATSAPP_NUMBER = "5567999999999"; // Substitua pelo número real

interface MotorcycleDetail {
  id: string;
  brand: string;
  model: string;
  version?: string;
  category?: string;
  yearManufacture: number;
  yearModel: number;
  mileage: number;
  fuelType: string;
  transmission: string;
  engineSize?: string;
  enginePower?: string;
  cylinderCapacity?: string;
  style?: string;
  condition: string;
  color: string;
  price: number | string;
  acceptsTrade: boolean;
  features: any;
  licensePlateEnd?: string;
  licensed: boolean;
  ownerCount: number;
  factoryReviewed: boolean;
  scheduledReviews: boolean;
  observations?: string;
  highlights?: string;
  slug: string;
  images: string[];
  imagesThumbnails: string[];
  active: boolean;
  sold: boolean;
  featured: boolean;
  viewCount: number;
  createdAt: string;
  metaTitle?: string;
  metaDescription?: string;
}

export default function MotorcycleDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const [motorcycle, setMotorcycle] = useState<MotorcycleDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;

    async function fetchMotorcycle() {
      try {
        setIsLoading(true);
        setError(null);
        const res = await fetch(`/api/motorcycles/${slug}`);
        if (!res.ok) {
          if (res.status === 404) {
            setError("Moto não encontrada.");
          } else {
            throw new Error("Erro ao carregar");
          }
          return;
        }
        const data = await res.json();
        setMotorcycle(data.data || data);
      } catch (err) {
        console.error(err);
        setError("Não foi possível carregar os dados da moto.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchMotorcycle();
  }, [slug]);

  if (isLoading) return <VehicleDetailSkeleton />;

  if (error || !motorcycle) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="bg-gray-800/50 p-5 rounded-full inline-block">
            <Bike size={40} className="text-gray-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-300">
            {error || "Moto não encontrada"}
          </h2>
          <p className="text-sm text-gray-500">
            O veículo que você procura pode ter sido vendido ou removido.
          </p>
          <a
            href="/motos"
            className="inline-flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 font-medium cursor-pointer"
          >
            Ver todas as motos
          </a>
        </div>
      </div>
    );
  }

  return (
    <VehicleDetailShell
      type="motorcycle"
      vehicle={motorcycle}
      galleryNode={
        <ImageGallery
          images={motorcycle.images}
          alt={`${motorcycle.brand} ${motorcycle.model} ${motorcycle.yearModel}`}
        />
      }
      backHref="/motos"
      crossLinkHref="/carros"
      crossLinkLabel="Carros"
      crossLinkIcon={<Car size={14} />}
      whatsappNumber={WHATSAPP_NUMBER}
    />
  );
}
