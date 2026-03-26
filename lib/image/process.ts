/**
 * Processamento de imagem no client.
 * Modo atual: sem compressão e sem conversão de formato (pass-through).
 * Limite: 10 MB por arquivo. Suporte: JPEG, PNG, WEBP, GIF, AVIF, BMP.
 */

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface ProcessedImage {
  full: Blob;
  thumb: Blob;
}

export interface ProcessOptions {
  fullMaxWidth?: number;
  thumbMaxWidth?: number;
  fullQuality?: number;
  thumbQuality?: number;
}

export async function processImage(
  file: File,
  _opts: ProcessOptions = {}
): Promise<ProcessedImage> {
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error(
      `Imagem "${file.name}" excede 10 MB. Tamanho: ${(file.size / 1024 / 1024).toFixed(1)} MB.`
    );
  }

  // Sem compressão/conversão: mantém bytes e formato originais.
  const full = file.slice(0, file.size, file.type);
  const thumb = file.slice(0, file.size, file.type);

  return { full, thumb };
}

export const ACCEPTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/bmp",
]);

export function isAcceptedImage(mimeType: string): boolean {
  return ACCEPTED_MIME_TYPES.has(mimeType);
}
