/**
 * Upload e delete de imagens no Supabase Storage (bucket vehicles).
 * Usado no client; usa createClient() do browser para enviar sessão (RLS authenticated).
 */

import { createClient } from "@/lib/supabase/client";

export const STORAGE_BUCKET = "vehicles";

export interface UploadedVehicleImage {
  fullUrl: string;
  thumbUrl: string;
  fullPath: string;
  thumbPath: string;
}

export interface UploadBlobOptions {
  vehicleType: "cars" | "motorcycles";
  vehicleId: string;
  index: number;
  fullBlob: Blob;
  thumbBlob: Blob;
  fullMimeType?: string;
  thumbMimeType?: string;
  fullExtension?: string;
  thumbExtension?: string;
}

export async function uploadVehicleImageBlobs({
  vehicleType,
  vehicleId,
  index,
  fullBlob,
  thumbBlob,
  fullMimeType = "application/octet-stream",
  thumbMimeType = "application/octet-stream",
  fullExtension = "bin",
  thumbExtension = "bin",
}: UploadBlobOptions): Promise<UploadedVehicleImage> {
  const form = new FormData();
  form.append("vehicleType", vehicleType);
  form.append("vehicleId", vehicleId);
  form.append("index", String(index));
  form.append(
    "full",
    new File([fullBlob], `${index}.${fullExtension}`, { type: fullMimeType }),
  );
  form.append(
    "thumb",
    new File([thumbBlob], `thumb_${index}.${thumbExtension}`, {
      type: thumbMimeType,
    }),
  );

  const response = await fetch("/api/storage/vehicle/upload", {
    method: "POST",
    body: form,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload?.error ?? `Upload full[${index}]: falha no envio`);
  }

  return {
    fullUrl: payload.fullUrl as string,
    thumbUrl: payload.thumbUrl as string,
    fullPath: payload.fullPath as string,
    thumbPath: payload.thumbPath as string,
  };
}

/** Paths devem ser relativos ao bucket (ex: "cars/id/0.webp"). Remove prefixo "vehicles/" se vier da API. */
export async function deleteVehicleImages(paths: string[]): Promise<void> {
  if (!paths.length) return;
  const supabase = createClient();
  const normalized = paths.map((p) =>
    p.startsWith("vehicles/") ? p.slice("vehicles/".length) : p
  );
  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove(normalized);
  if (error) throw new Error(`Delete imagens: ${error.message}`);
}
