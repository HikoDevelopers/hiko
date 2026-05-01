// src/components/RunStats.tsx
// Pannello statistiche live mostrato sopra/sotto la mini-mappa
// durante la corsa attiva: distanza, passo, tempo (cfr. Doc § 5 Schermata corsa attiva).

import { formatDuration, formatPace } from '../lib/turfHelpers';

interface RunStatsProps {
  distanceKm: number;
  paceMinKm: number;
  durationSeconds: number;
  progressPercent: number;
}

export function RunStats({
  distanceKm,
  paceMinKm,
  durationSeconds,
  progressPercent,
}: RunStatsProps) {
  return (
    <div className="grid grid-cols-3 gap-3 p-4 bg-white/95 backdrop-blur rounded-2xl shadow-md">
      <Stat label="Distanza" value={distanceKm.toFixed(2)} unit="km" />
      <Stat label="Passo" value={formatPace(paceMinKm)} unit="min/km" />
      <Stat label="Tempo" value={formatDuration(durationSeconds)} unit="" />

      <div className="col-span-3">
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>Completamento</span>
          <span>{progressPercent.toFixed(0)}%</span>
        </div>
        <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-500"
            style={{ width: `${Math.min(100, progressPercent)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit: string;
}) {
  return (
    <div className="text-center">
      <div className="text-xs uppercase tracking-wide text-slate-500">
        {label}
      </div>
      <div className="text-2xl font-bold text-slate-900 leading-tight">
        {value}
      </div>
      {unit && <div className="text-[10px] text-slate-400">{unit}</div>}
    </div>
  );
}
