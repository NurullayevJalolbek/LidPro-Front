"use client";

export default function DashboardError({ reset }: { reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="rounded-2xl border border-brand-border bg-brand-panel p-6 text-center">
        <h1 className="mb-4 text-lg font-semibold">Profilni yuklab bo‘lmadi</h1>
        <button type="button" className="cursor-pointer text-brand-focus underline" onClick={reset}>
          Qayta urinish
        </button>
      </div>
    </main>
  );
}
