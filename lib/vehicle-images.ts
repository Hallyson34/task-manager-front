/**
 * Lógica genérica de upload de imagens de veículos (carros e motos).
 * Processa arquivos no client, envia para Supabase Storage e retorna URLs + paths.
 */

import { processImage, isAcceptedImage, MAX_IMAGE_SIZE_BYTES } from "@/lib/image/process";
import {
  uploadVehicleImageBlobs,
  deleteVehicleImages,
} from "@/lib/supabase/storage";

export type VehicleType = "cars" | "motorcycles";

export interface UploadVehicleImagesParams {
  vehicleType: VehicleType;
  vehicleId: string;
  newFiles: File[];
  keptExistingUrls: string[];
  keptExistingThumbUrls: string[];
  keptExistingFullPaths: string[];
  keptExistingThumbPaths: string[];
  removedPaths: string[];
  onProgress?: (step: string, percent: number) => void;
}

export interface UploadVehicleImagesResult {
  imageUrls: string[];
  imageThumbnails: string[];
  imagePaths: string[];
  imageThumbnailPaths: string[];
}

function getFileExtension(file: File): string {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName) return fromName;
  const fromMime = file.type.split("/").pop()?.toLowerCase();
  return fromMime || "bin";
}

export async function uploadVehicleImages({
  vehicleType,
  vehicleId,
  newFiles,
  keptExistingUrls,
  keptExistingThumbUrls,
  keptExistingFullPaths,
  keptExistingThumbPaths,
  removedPaths,
  onProgress,
}: UploadVehicleImagesParams): Promise<UploadVehicleImagesResult> {
  const newUrls: string[] = [];
  const newThumbUrls: string[] = [];
  const newFullPaths: string[] = [];
  const newThumbPaths: string[] = [];

  if (removedPaths.length > 0) {
    onProgress?.("Removendo imagens antigas…", 5);
    await deleteVehicleImages(removedPaths);
  }

  if (newFiles.length > 0) {
    const startIndex = keptExistingFullPaths.length;
    for (let i = 0; i < newFiles.length; i++) {
      const file = newFiles[i];
      if (!isAcceptedImage(file.type)) {
        throw new Error(`Formato não suportado: ${file.name} (${file.type})`);
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        throw new Error(
          `"${file.name}" excede 10 MB (${(file.size / 1024 / 1024).toFixed(1)} MB).`
        );
      }

      const pct = 10 + Math.round((i / newFiles.length) * 70);
      onProgress?.(`Convertendo ${i + 1}/${newFiles.length}…`, pct);

      const { full, thumb } = await processImage(file);

      onProgress?.(`Enviando ${i + 1}/${newFiles.length}…`, pct + 5);

      const result = await uploadVehicleImageBlobs({
        vehicleType,
        vehicleId,
        index: startIndex + i,
        fullBlob: full,
        thumbBlob: thumb,
        fullMimeType: file.type,
        thumbMimeType: file.type,
        fullExtension: getFileExtension(file),
        thumbExtension: getFileExtension(file),
      });

      newUrls.push(result.fullUrl);
      newThumbUrls.push(result.thumbUrl);
      newFullPaths.push(result.fullPath);
      newThumbPaths.push(result.thumbPath);
    }
  }

  onProgress?.("Salvando…", 90);

  return {
    imageUrls: [...keptExistingUrls, ...newUrls],
    imageThumbnails: [...keptExistingThumbUrls, ...newThumbUrls],
    imagePaths: [...keptExistingFullPaths, ...newFullPaths],
    imageThumbnailPaths: [...keptExistingThumbPaths, ...newThumbPaths],
  };
}
