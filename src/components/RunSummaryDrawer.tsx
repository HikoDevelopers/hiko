// src/components/RunSummaryDrawer.tsx
// Tendina di riepilogo a fine corsa, mostrata quando l'utente preme "Termina".
// Contenuto: distanza, tempo, passo, completamento, confronto con run passate
// (cfr. Doc § 5: "A fine corsa: tendina con riepilogo, confronto con run passate, punteggi sfide").
//
// Per Sett. 3 il confronto con run passate è implementato come prop opzionale
// (la lista delle ultime corse arriva da Backend, sett. 3 task "API profilo utente"
// — Frontend 2 / Backend integrano poi i dati).

import { formatDuration, formatPace } from '../lib/turfHelpers';

interface PastRun {
  data_inizio: string;
  durata: number;
  distanza_effettiva: number;
}

interface RunSummaryDrawerProps {
  open: boolean;
  onClose: () => void;
  onSave: () => void;
  /** dati della corsa appena terminata */
  distanceKm: number;
  durationSeconds: number;
  paceMinKm: number;
  averageSpeedKmh: number;
  progressPercent: number;
  /** ultime corse sullo stesso percorso, per il confronto */
  pastRuns?: PastRun[];
  saving?: boolean;
}

export function RunSummaryDrawer({
  open,
  onClose,
  onSave,
  distanceKm,
  durationSeconds,
  paceMinKm,
  averageSpeedKmh,
  progressPercent,
  pastRuns = [],
  saving = false,
}: RunSummaryDrawerProps) {
  if (!open) return null;

  const best = pastRuns.length
    ? pastRuns.reduce((b, r) => (r.durata < b.durata ? r : b))
    : null;

  return (
    <div className="fixed inset-0 z-[1100] flex items-end sm:items-center justify-center bg-black/40">
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-6 animate-in slide-in-from-bottom">
        <div className="mx-auto h-1.5 w-12 bg-slate-300 rounded-full sm:hidden mb-4" />

        <h2 className="text-xl font-bold mb-1">Corsa terminata</h2>
        <p className="text-sm text-slate-500 mb-5">
          Riepilogo della tua sessione
        </p>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <SummaryCell label="Distanza" value={`${distanceKm.toFixed(2)} km`} />
          <SummaryCell label="Tempo" value={formatDuration(durationSeconds)} />
          <SummaryCell label="Passo medio" value={formatPace(paceMinKm)} />
          <SummaryCell
            label="Velocità media"
            value={`${averageSpeedKmh.toFixed(1)} km/h`}
          />
          <SummaryCell
            label="Completamento"
            value={`${progressPercent.toFixed(0)}%`}
          />
          <SummaryCell
            label="Punti sul tracciato"
            value={String(Math.round(distanceKm * 1000) /* placeholder */)}
          />
        </div>

        {best && (
          <div className="mb-5 p-3 rounded-xl bg-blue-50 border border-blue-100">
            <div className="text-xs text-blue-700 font-medium mb-1">
              Confronto con il tuo record
            </div>
            <div className="text-sm text-slate-700">
              Miglior tempo precedente:{' '}
              <span className="font-semibold">{formatDuration(best.durata)}</span>{' '}
              su {best.distanza_effettiva.toFixed(2)} km
            </div>
            <div className="text-sm mt-1">
              {durationSeconds < best.durata ? (
                <span className="text-green-700 font-semibold">
                  Nuovo personal best!
                </span>
              ) : (
                <span className="text-slate-500">
                  +{formatDuration(durationSeconds - best.durata)} dal tuo PB
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-50"
          >
            Scarta
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="flex-1 h-11 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? 'Salvataggio…' : 'Salva corsa'}
          </button>
        </div>
      </div>
    </div>
  );
}

function SummaryCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-lg font-semibold text-slate-900">{value}</div>
    </div>
  );
}
