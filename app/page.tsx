import {
  CarsSection,
  Features,
  Home,
  Location,
  MotorcyclesSection,
} from "@/app/components";
import ContactSection from "./components/sections/Contact";

export default function HomePage() {
  return (
    <>
      <Home />
      <CarsSection />
      <MotorcyclesSection />
      <Features />
      <Location />
      <ContactSection />
    </>
  );
}
