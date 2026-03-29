"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Play, Square } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { resolveCarDisplayName } from "@/lib/dto/car.dto";

type ShopcarFeature = { name: string; checked: boolean; category: string };

type ShopcarVehicle = {
  shopcarId?: string;
  brand: string;
  model: string;
  version?: string | null;
  name?: string;
  category: string;
  yearManufacture: number;
  yearModel: number;
  mileage: number | null;
  fuelType: string;
  transmission: string;
  engineSize?: string | null;
  color: string;
  price: number;
  doors: number | null;
  seats: number | null;
  features: ShopcarFeature[];
  licensePlateEnd?: string | null;
  observations?: string;
  highlights?: string;
  imagePaths: string[];
  imageThumbnailPaths: string[];
  metaTitle?: string;
  metaDescription?: string;
  active?: boolean;
  featured?: boolean;
};

type LogLine = { t: number; level: "info" | "ok" | "err"; text: string };

/** WebP qualidade 1.0 — sem recompressão agressiva (como no script Node). */
async function blobToWebp(blob: Blob): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = bmp.width;
    canvas.height = bmp.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return blob;
    ctx.drawImage(bmp, 0, 0);
    const out = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), "image/webp", 1);
    });
    return out ?? blob;
  } catch {
    return blob;
  }
}

function normalizeFeatures(raw: ShopcarFeature[]) {
  return raw.map((f) => ({
    category: f.category,
    name: f.name,
    checked: f.checked,
  }));
}

export default function ShopcarImportClient() {
  const supabase = useRef(createClient());
  const [me, setMe] = useState<{
    isAdmin: boolean;
    email: string;
  } | null>(null);
  const [meLoading, setMeLoading] = useState(true);

  const [totalInJson, setTotalInJson] = useState(0);
  const [limit, setLimit] = useState<string>("");
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [failed, setFailed] = useState(0);
  const [currentLabel, setCurrentLabel] = useState("");
  const [imagePhase, setImagePhase] = useState("");
  const abortRef = useRef(false);

  const pushLog = useCallback((level: LogLine["level"], text: string) => {
    setLogs((prev) => [...prev, { t: Date.now(), level, text }]);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("/api/auth/me", { credentials: "include" });
        const data = await r.json().catch(() => ({}));
        if (cancelled) return;
        if (!r.ok || !data?.isAdmin) {
          setMe(null);
        } else {
          setMe({ isAdmin: true, email: data.email ?? "" });
        }
      } catch {
        if (!cancelled) setMe(null);
      } finally {
        if (!cancelled) setMeLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    (async () => {
      const {
        data: { session },
      } = await supabase.current.auth.getSession();
      if (session?.user) {
        pushLog(
          "info",
          `Sessão Supabase ativa: ${session.user.email ?? session.user.id}`,
        );
      }
    })();
  }, [pushLog]);

  const runImport = async () => {
    if (running) return;
    abortRef.current = false;
    setRunning(true);
    setCompleted(0);
    setFailed(0);
    setLogs([]);
    setCurrentLabel("");
    setImagePhase("");

    const lim = limit.trim() === "" ? null : parseInt(limit, 10);
    const maxN =
      lim != null && Number.isFinite(lim) && lim > 0 ? lim : Number.POSITIVE_INFINITY;

    try {
      const res = await fetch("/api/admin/shopcar-vehicles", {
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushLog("err", json?.error ?? `Erro ao ler JSON (${res.status})`);
        return;
      }
      const all = json as ShopcarVehicle[];
      const list = all.slice(0, maxN);
      setTotalInJson(all.length);
      pushLog(
        "info",
        `Lista carregada: ${list.length} veículo(s)${lim ? ` (limite ${lim})` : ""}.`,
      );

      for (let i = 0; i < list.length; i++) {
        if (abortRef.current) {
          pushLog("info", "Interrompido pelo usuário.");
          break;
        }

        const v = list[i];
        const label = `${v.brand} ${v.model} (${v.shopcarId ?? "?"})`;
        setCurrentLabel(`${i + 1}/${list.length} — ${label}`);

        const n = v.imagePaths?.length ?? 0;
        if (n === 0 || v.imageThumbnailPaths?.length !== n) {
          pushLog("err", `[${label}] Arrays de imagem inválidos.`);
          setFailed((f) => f + 1);
          continue;
        }

        const carId = crypto.randomUUID();
        const imageUrls: string[] = [];
        const thumbUrls: string[] = [];
        const fullPaths: string[] = [];
        const thumbPaths: string[] = [];

        try {
          for (let j = 0; j < n; j++) {
            if (abortRef.current) break;
            setImagePhase(`Imagem ${j + 1}/${n} (full + thumb → WebP → upload)`);

            const [fullRes, thumbRes] = await Promise.all([
              fetch(
                `/api/admin/shopcar-image?path=${encodeURIComponent(v.imagePaths[j])}`,
                { credentials: "include" },
              ),
              fetch(
                `/api/admin/shopcar-image?path=${encodeURIComponent(v.imageThumbnailPaths[j])}`,
                { credentials: "include" },
              ),
            ]);

            if (!fullRes.ok || !thumbRes.ok) {
              throw new Error(
                `Falha ao baixar imagem ${j}: ${fullRes.status} / ${thumbRes.status}`,
              );
            }

            const [fullBlob, thumbBlob] = await Promise.all([
              fullRes.blob(),
              thumbRes.blob(),
            ]);
            const fullWebp = await blobToWebp(fullBlob);
            const thumbWebp = await blobToWebp(thumbBlob);

            const form = new FormData();
            form.append("vehicleType", "cars");
            form.append("vehicleId", carId);
            form.append("index", String(j));
            form.append(
              "full",
              new File([fullWebp], `${j}.webp`, { type: "image/webp" }),
            );
            form.append(
              "thumb",
              new File([thumbWebp], `thumb_${j}.webp`, { type: "image/webp" }),
            );

            const up = await fetch("/api/storage/vehicle/upload", {
              method: "POST",
              body: form,
              credentials: "include",
            });
            const upJson = await up.json().catch(() => ({}));
            if (!up.ok) {
              throw new Error(upJson?.error ?? `Upload ${j} falhou (${up.status})`);
            }
            imageUrls.push(upJson.fullUrl as string);
            thumbUrls.push(upJson.thumbUrl as string);
            fullPaths.push(upJson.fullPath as string);
            thumbPaths.push(upJson.thumbPath as string);
          }

          if (abortRef.current) break;

          const name = resolveCarDisplayName({
            name: v.name,
            brand: v.brand,
            model: v.model,
            version: v.version,
          });
          const versionNorm =
            v.version != null && String(v.version).trim() !== ""
              ? String(v.version).trim().slice(0, 100)
              : null;
          const doors =
            v.doors != null && v.doors >= 2 && v.doors <= 5 ? v.doors : 4;
          const seats =
            v.seats != null && v.seats >= 2 && v.seats <= 9 ? v.seats : 5;

          const body = {
            id: carId,
            brand: v.brand,
            model: v.model,
            version: versionNorm,
            name: name.slice(0, 255),
            category: v.category,
            yearManufacture: v.yearManufacture,
            yearModel: v.yearModel,
            mileage: v.mileage ?? undefined,
            fuelType: v.fuelType,
            transmission: v.transmission,
            engineSize: v.engineSize?.trim() || undefined,
            color: v.color,
            price: v.price,
            doors,
            seats,
            features: normalizeFeatures(v.features ?? []),
            licensePlateEnd: v.licensePlateEnd?.slice(0, 1) || undefined,
            observations: v.observations?.trim() || undefined,
            highlights: v.highlights?.trim() || undefined,
            images: imageUrls,
            imagesThumbnails: thumbUrls,
            imagePaths: fullPaths,
            imageThumbnailPaths: thumbPaths,
            metaTitle: v.metaTitle?.slice(0, 100) || undefined,
            metaDescription: v.metaDescription?.slice(0, 200) || undefined,
            active: v.active ?? true,
            featured: v.featured ?? false,
          };

          setImagePhase("Salvando no banco…");
          const cr = await fetch("/api/cars", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(body),
          });
          const crJson = await cr.json().catch(() => ({}));
          if (!cr.ok) {
            throw new Error(
              typeof crJson?.error === "string"
                ? crJson.error
                : `API carros ${cr.status}`,
            );
          }

          pushLog("ok", `Criado: ${name} (${carId})`);
          setCompleted((c) => c + 1);
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          pushLog("err", `[${label}] ${msg}`);
          setFailed((f) => f + 1);
        }
      }

      pushLog("info", "Fim do processamento.");
    } finally {
      setRunning(false);
      setImagePhase("");
      setCurrentLabel("");
    }
  };

  if (meLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-2 text-gray-400">
        <Loader2 className="h-6 w-6 animate-spin" />
        Carregando…
      </div>
    );
  }

  if (!me) {
    return (
      <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-6 text-red-300">
        Acesso negado. Faça login como administrador.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center gap-2 text-gray-400 transition-colors hover:text-white"
        >
          <ArrowLeft size={20} />
          Voltar
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-white">Importação Shopcar</h1>
        <p className="mt-1 text-sm text-gray-400">
          Importa a partir de `sema-veiculos-shopcar/vehicles.json` (servidor),
          faz upload das imagens e cria os registros na API.
        </p>
        <p className="mt-1 text-xs text-gray-500">
          Logado como {me.email}
        </p>
      </div>

      <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4 space-y-4">
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-sm text-gray-400">Limite (opcional)</span>
            <input
              type="text"
              inputMode="numeric"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="Ex.: 5 — vazio = todos"
              className="rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-white placeholder:text-gray-600"
              disabled={running}
            />
          </label>
          <button
            type="button"
            onClick={runImport}
            disabled={running}
            className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 font-medium text-white transition-colors hover:bg-green-500 disabled:opacity-50"
          >
            {running ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            Iniciar importação
          </button>
          <button
            type="button"
            onClick={() => {
              abortRef.current = true;
            }}
            disabled={!running}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-600 px-4 py-2 text-gray-300 transition-colors hover:bg-gray-800 disabled:opacity-40"
          >
            <Square className="h-4 w-4" />
            Parar
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
          <div className="rounded-lg bg-gray-950/80 p-3">
            <div className="text-gray-500">No JSON</div>
            <div className="text-lg font-semibold text-white">{totalInJson}</div>
          </div>
          <div className="rounded-lg bg-gray-950/80 p-3">
            <div className="text-gray-500">Concluídos</div>
            <div className="text-lg font-semibold text-green-400">{completed}</div>
          </div>
          <div className="rounded-lg bg-gray-950/80 p-3">
            <div className="text-gray-500">Falhas</div>
            <div className="text-lg font-semibold text-red-400">{failed}</div>
          </div>
          <div className="rounded-lg bg-gray-950/80 p-3">
            <div className="text-gray-500">Fase</div>
            <div className="truncate text-xs text-gray-300" title={imagePhase}>
              {imagePhase || "—"}
            </div>
          </div>
        </div>

        {currentLabel && (
          <p className="text-sm text-gray-300">{currentLabel}</p>
        )}
      </div>

      <div className="rounded-xl border border-gray-800 bg-black/40 p-4">
        <h2 className="mb-2 text-sm font-medium text-gray-400">Log</h2>
        <div className="max-h-[min(50vh,420px)] space-y-1 overflow-y-auto font-mono text-xs">
          {logs.length === 0 ? (
            <p className="text-gray-600">Nenhuma linha ainda.</p>
          ) : (
            logs.map((line, idx) => (
              <div
                key={`${line.t}-${idx}`}
                className={
                  line.level === "err"
                    ? "text-red-400"
                    : line.level === "ok"
                      ? "text-green-400"
                      : "text-gray-300"
                }
              >
                {line.text}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
