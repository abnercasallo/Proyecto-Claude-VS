"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GroupError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
      <p className="text-gray-500">Ocurrió un error al cargar el grupo.</p>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Intentar de nuevo
        </button>
        <Link
          href="/groups"
          className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
        >
          Volver a grupos
        </Link>
      </div>
    </div>
  );
}
