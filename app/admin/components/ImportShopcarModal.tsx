"use client";

import { Link2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/Dialog";
import ImportShopcarModalCar, {
  type ScrapedVehicle,
} from "@/app/admin/components/ImportShopcarModalCar";

export type { ScrapedVehicle };

export interface ImportShopcarModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Chamado ao confirmar importação (dados + arquivos de foto para o formulário). */
  onApply: (vehicle: ScrapedVehicle, imageFiles: File[]) => void;
}

export default function ImportShopcarModal({
  open,
  onOpenChange,
  onApply,
}: ImportShopcarModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[min(92vh,920px)] w-[calc(100%-1.5rem)] max-w-3xl gap-0 overflow-hidden border-gray-800 bg-gradient-to-b from-gray-900 to-gray-950 p-0 shadow-2xl shadow-black/50 sm:w-full">
        <DialogHeader className="relative space-y-0 border-b border-gray-800 bg-gray-900/80 px-6 pb-5 pt-6 text-left sm:pr-12">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-green-500/50 to-transparent"
            aria-hidden
          />
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-green-500/25 bg-green-500/10">
              <Link2 className="h-6 w-6 text-green-500" aria-hidden />
            </div>
            <div className="min-w-0 flex-1 space-y-2 pt-0.5">
              <DialogTitle className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                Importar do{" "}
                <span className="text-green-500">Shopcar</span>
              </DialogTitle>
            </div>
          </div>
        </DialogHeader>
        <div className="scrollbar-admin max-h-[min(72vh,720px)] overflow-y-auto overscroll-contain px-6 py-5">
          <ImportShopcarModalCar
            onApply={(vehicle, imageFiles) => {
              onApply(vehicle, imageFiles);
              onOpenChange(false);
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
