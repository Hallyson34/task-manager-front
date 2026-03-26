"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import { Upload, X } from "lucide-react";
import { MAX_IMAGE_SIZE_BYTES } from "@/lib/image/process";

/** Slot de imagem já salva: URL pode repetir no array; use sourceIndex para key e remoção. */
export interface ExistingImageSlot {
  url: string;
  /** Índice na lista completa `existingImageUrls` do formulário (não muda ao filtrar removidos). */
  sourceIndex: number;
}

export interface ImageUploaderProps {
  value: File[];
  existingSlots?: ExistingImageSlot[];
  onChange: (files: File[]) => void;
  onRemoveExisting?: (sourceIndex: number) => void;
  maxFiles?: number;
  accept?: string;
}

const MAX_MB = MAX_IMAGE_SIZE_BYTES / 1024 / 1024;

export function ImageUploader({
  value,
  existingSlots = [],
  onChange,
  onRemoveExisting,
  maxFiles = 10,
  accept = "image/jpeg,image/png,image/webp,image/gif,image/avif,image/bmp",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [sizeError, setSizeError] = useState<string | null>(null);

  const totalCount = existingSlots.length + value.length;
  const remaining = maxFiles - totalCount;

  // Criar blob URLs só quando a lista de arquivos mudar (evita refetch a cada re-render do form)
  const fileKey = useMemo(
    () => value.map((f) => `${f.name}-${f.size}-${f.lastModified}`).join("|"),
    [value]
  );
  const [blobUrls, setBlobUrls] = useState<string[]>([]);
  useEffect(() => {
    if (value.length === 0) {
      setBlobUrls([]);
      return;
    }
    const urls = value.map((file) => URL.createObjectURL(file));
    setBlobUrls(urls);
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [fileKey]);

  function handleFiles(incoming: FileList | null) {
    if (!incoming) return;
    setSizeError(null);

    const valid: File[] = [];
    const tooBig: string[] = [];

    for (let i = 0; i < incoming.length && valid.length < remaining; i++) {
      const file = incoming[i];
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        tooBig.push(file.name);
      } else {
        valid.push(file);
      }
    }

    if (tooBig.length > 0) {
      setSizeError(
        `Máximo ${MAX_MB} MB por imagem. Excluídos: ${tooBig.slice(0, 3).join(", ")}${tooBig.length > 3 ? "…" : ""}`
      );
    }
    onChange([...value, ...valid]);
  }

  function removeNew(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-3">
      <div
        onClick={() => remaining > 0 && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`
          flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 transition-colors cursor-pointer
          ${dragOver ? "border-green-500 bg-green-500/10" : "border-gray-600 bg-gray-800/50 hover:border-gray-500"}
          ${remaining === 0 ? "pointer-events-none opacity-50" : ""}
        `}
      >
        <Upload className="h-8 w-8 text-gray-400" />
        <p className="text-sm text-gray-300">
          {remaining === 0
            ? "Limite de imagens atingido"
            : `Clique ou arraste imagens aqui (${totalCount}/${maxFiles})`}
        </p>
        <p className="text-xs text-gray-500">
          JPEG, PNG, WEBP. Máx. {MAX_MB} MB por imagem.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={accept}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {sizeError && (
        <p className="text-sm text-amber-500">{sizeError}</p>
      )}

      {(existingSlots.length > 0 || value.length > 0) && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {existingSlots.map(({ url, sourceIndex }) => (
            <div
              key={`existing-${sourceIndex}`}
              className="group relative aspect-square overflow-hidden rounded-lg border border-gray-700"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt=""
                className="h-full w-full object-cover"
              />
              {onRemoveExisting && (
                <button
                  type="button"
                  onClick={() => onRemoveExisting(sourceIndex)}
                  className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <X className="h-6 w-6 text-white" />
                </button>
              )}
            </div>
          ))}

          {value.map((file, i) => (
            <div
              key={`new-${file.name}-${file.size}-${file.lastModified}-${i}`}
              className="group relative aspect-square overflow-hidden rounded-lg border border-gray-700"
            >
              {blobUrls[i] && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={blobUrls[i]}
                  alt=""
                  className="h-full w-full object-cover"
                />
              )}
              <button
                type="button"
                onClick={() => removeNew(i)}
                className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100"
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
