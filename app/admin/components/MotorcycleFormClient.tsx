"use client";

import dynamic from "next/dynamic";

/** Sem SSR: Radix Select gera IDs de aria-controls diferentes no servidor vs cliente. */
export default dynamic(() => import("./MotorcycleForm"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="text-center">
        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-green-500" />
        <p className="text-gray-400">Carregando formulário...</p>
      </div>
    </div>
  ),
});
