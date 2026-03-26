import { ChevronLeft, ChevronRight } from "lucide-react";

interface CarouselControlsProps {
  onPrev: () => void;
  onNext: () => void;
}

export default function CarouselControls({
  onPrev,
  onNext,
}: CarouselControlsProps) {
  return (
    <>
      <button
        onClick={onPrev}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 bg-green-500 hover:bg-green-400 text-black p-3 rounded-full shadow-lg transition transform hover:scale-110 z-10"
        aria-label="Anterior"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        onClick={onNext}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 bg-green-500 hover:bg-green-400 text-black p-3 rounded-full shadow-lg transition transform hover:scale-110 z-10"
        aria-label="Próximo"
      >
        <ChevronRight size={24} />
      </button>
    </>
  );
}
