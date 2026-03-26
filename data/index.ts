import { Car, Motorcycle, NavItem } from "../types";
import carsData from "./cars.json";
import motorcyclesData from "./motorcycles.json";

/** Marca -> { Modelo -> Categoria } (para formulário de carros) */
export type ModelCarsData = Record<string, Record<string, string>>;

/** Modelo de moto: cilindradas (cc) e estilo */
export type ModelMotorcycleValue = { cc: number; style: string };
/** Marca -> { Modelo -> { cc, style } } (para formulário de motos) */
export type ModelMotorcyclesData = Record<string, Record<string, ModelMotorcycleValue>>;

export const modelCars = carsData as ModelCarsData;
export const modelMotorcycles = motorcyclesData as ModelMotorcyclesData;
export const carBrands = Object.keys(modelCars).sort();
export const motorcycleBrands = Object.keys(modelMotorcycles).sort();

export const carsMock: Car[] = [
  {
    id: 1,
    model: "Jeep Compass",
    year: 2021,
    transmission: "Automático",
    price: "R$ 145.000",
    image:
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=80",
  },
  {
    id: 2,
    model: "Toyota Corolla",
    year: 2022,
    transmission: "Automático",
    price: "R$ 128.000",
    image:
      "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&q=80",
  },
  {
    id: 3,
    model: "Honda HR-V",
    year: 2021,
    transmission: "CVT",
    price: "R$ 115.000",
    image:
      "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&q=80",
  },
  {
    id: 4,
    model: "Volkswagen Tiguan",
    year: 2020,
    transmission: "Automático",
    price: "R$ 135.000",
    image:
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80",
  },
];

export const motorcyclesMock: Motorcycle[] = [
  {
    id: 1,
    model: "Yamaha MT-07",
    year: 2022,
    price: "R$ 42.000",
    image:
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800&q=80",
  },
  {
    id: 2,
    model: "Honda CB 650R",
    year: 2021,
    price: "R$ 45.000",
    image:
      "https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=800&q=80",
  },
  {
    id: 3,
    model: "Kawasaki Z900",
    year: 2022,
    price: "R$ 52.000",
    image:
      "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&q=80",
  },
];

export const navItems: NavItem[] = [
  { label: "Carros", href: "/carros" },
  { label: "Motos", href: "/motos" },
  { label: "Localização", sectionId: "localizacao" },
  { label: "Contato", sectionId: "contato" },
];

export const WHATSAPP_NUMBER = "5567999999999";
export const PHONE_NUMBER = "+556733334444";
export const STORE_ADDRESS =
  "Av. Presidente Ernesto Geisel, 1686 - Jardim Joquei Club, Campo Grande - MS, 79080-505";
export const MAPS_COORDINATES = "-20.487411,-54.632892";
export const GOOGLE_MAPS_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3737.458776716602!2d-54.632892!3d-20.487411!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9486e781225298ef%3A0xc66e52c5c725e6a4!2sSema%20Veiculos%20%7C%20Compra%20e%20Venda%20de%20Ve%C3%ADculos%20Seminovos%20%7C%20Campo%20Grande%20MS!5e0!3m2!1spt-BR!2sbr!4v1765936854860!5m2!1spt-BR!2sbr";
export const STORE_FACADE_IMAGE =
  "/fachada.webp";
