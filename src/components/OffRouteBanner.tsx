// src/components/OffRouteBanner.tsx
// Avviso visivo "fuori percorso" come da requisito:
// "Avviso se si esce dal percorso (Turf.js)" — Doc § 5 Schermata corsa attiva.

interface Props {
  visible: boolean;
  distanceMeters: number;
}

export function OffRouteBanner({ visible, distanceMeters }: Props) {
  if (!visible) return null;
  return (
    <div
      role="alert"
      aria-live="polite"
      className="absolute top-3 left-1/2 -translate-x-1/2 z-[1000] flex items-center gap-2 px-4 py-2 rounded-full bg-red-600 text-white text-sm font-medium shadow-lg"
    >
      <span aria-hidden>⚠️</span>
      <span>
        Sei fuori percorso ({Math.round(distanceMeters)} m dal tracciato)
      </span>
    </div>
  );
}
