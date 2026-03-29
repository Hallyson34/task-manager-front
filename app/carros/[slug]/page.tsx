"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Car, Bike, Motorbike } from "lucide-react";
import { ImageGallery } from "@/app/components/vehicles/ImageGallery";
import { VehicleDetailSkeleton, VehicleDetailShell } from "@/app/components/vehicles/VehicleDetailShell";

const WHATSAPP_NUMBER = "5567999999999"; // Substitua pelo número real

interface CarDetail {
  id: string;
  brand: string;
  model: string;
  name?: string;
  version?: string;
  category: string;
  yearManufacture: number;
  yearModel: number;
  mileage: number;
  fuelType: string;
  transmission: string;
  engineSize?: string;
  color: string;
  price: number | string;
  doors: number;
  seats: number;
  features: any;
  licensePlateEnd?: string;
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

export default function CarDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const [car, setCar] = useState<CarDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;

    async function fetchCar() {
      try {
        setIsLoading(true);
        setError(null);
        const res = await fetch(`/api/cars/${slug}`);
        if (!res.ok) {
          if (res.status === 404) {
            setError("Carro não encontrado.");
          } else {
            throw new Error("Erro ao carregar");
          }
          return;
        }
        const data = await res.json();
        setCar(data.data || data);
      } catch (err) {
        console.error(err);
        setError("Não foi possível carregar os dados do veículo.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchCar();
  }, [slug]);

  if (isLoading) return <VehicleDetailSkeleton />;

  if (error || !car) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="bg-gray-800/50 p-5 rounded-full inline-block">
            <Car size={40} className="text-gray-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-300">
            {error || "Carro não encontrado"}
          </h2>
          <p className="text-sm text-gray-500">
            O veículo que você procura pode ter sido vendido ou removido.
          </p>
          <a
            href="/carros"
            className="inline-flex items-center gap-2 text-sm text-green-500 hover:text-green-400 font-medium cursor-pointer"
          >
            Ver todos os carros
          </a>
        </div>
      </div>
    );
  }

  return (
    <VehicleDetailShell
      type="car"
      vehicle={car}
      galleryNode={
        <ImageGallery
          images={car.images}
          alt={`${car.name?.trim() || `${car.brand} ${car.model}`.trim()} ${car.yearModel}`}
        />
      }
      backHref="/carros"
      crossLinkHref="/motos"
      crossLinkLabel="Motos"
      crossLinkIcon={<Motorbike size={14} />}
      whatsappNumber={WHATSAPP_NUMBER}
    />
  );
}
