// src/pages/PostRunSummary.tsx
// Schermata riepilogo post-corsa (Sett. 4, task "Alta" per Frontend 1).
// Riceve i dati della corsa via router state dopo il salvataggio.
// Mostra: statistiche complete, sfide completate, confronto con run passate.
// (cfr. Documentazione Tecnica § 5 "A fine corsa: tendina con riepilogo,
//  confronto con run passate, punteggi sfide").

import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useRuns } from '@/hooks/useRuns';
import { formatDuration, formatPace } from '@/lib/turfHelpers';

export interface PostRunState {
  routeName: string;
  routeId: string;
  distanceKm: number;
  durationSeconds: number;
  paceMinKm: number;
  speedKmh: number;
  progressPercent: number;
  completata: boolean;
  completedChallenges: Array<{ nome: string; punteggio: number }>;
}

export default function PostRunSummary() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as PostRunState | null;
  const { user } = useAuth();
  const { data: pastRuns } = useRuns(user?.id);

  if (!state) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-6">
        <p className="text-gray-500 text-center">
          Nessun dato di corsa disponibile.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold min-h-[44px]"
        >
          Torna alla mappa
        </button>
      </div>
    );
  }

  // Corse passate sullo stesso percorso (max 3) per il confronto
  const sameRouteRuns = (pastRuns ?? [])
    .filter((r) => r.route_id === state.routeId)
    .slice(0, 3);

  const bestPace =
    sameRouteRuns.length > 0
      ? Math.min(...sameRouteRuns.map((r) => r.passo_medio))
      : null;

  const isNewPB =
    bestPace !== null &&
    state.paceMinKm > 0 &&
    state.paceMinKm < bestPace;

  const totalPoints = state.completedChallenges.reduce(
    (sum, c) => sum + c.punteggio,
    0,
  );

  return (
    <div className="min-h-screen bg-slate-100 pb-24">
      {/* Header blu */}
      <div className="bg-blue-600 text-white px-5 pt-12 pb-10">
        <p className="text-blue-200 text-sm mb-1 truncate">{state.routeName}</p>
        <h1 className="text-2xl font-bold mb-1">
          {state.completata ? 'Percorso completato! 🎉' : 'Corsa terminata'}
        </h1>
        {isNewPB && (
          <span className="inline-block mt-1 px-3 py-1 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">
            🏅 Nuovo Personal Best!
          </span>
        )}
        {totalPoints > 0 && (
          <p className="text-blue-100 text-sm mt-2">
            +{totalPoints} punti guadagnati
          </p>
        )}
      </div>

      <div className="px-4 -mt-5 space-y-4">
        {/* Statistiche principali */}
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            La tua corsa
          </p>
          <div className="grid grid-cols-2 gap-3">
            <StatCell
              label="Distanza"
              value={`${state.distanceKm.toFixed(2)} km`}
            />
            <StatCell
              label="Tempo"
              value={formatDuration(state.durationSeconds)}
            />
            <StatCell
              label="Passo medio"
              value={formatPace(state.paceMinKm)}
            />
            <StatCell
              label="Velocità"
              value={`${state.speedKmh.toFixed(1)} km/h`}
            />
          </div>

          {/* Barra completamento */}
          <div className="mt-3">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Completamento percorso</span>
              <span>{state.progressPercent.toFixed(0)}%</span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${Math.min(100, state.progressPercent)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Confronto con run passate */}
        {bestPace !== null && (
          <div className="bg-white rounded-2xl shadow-sm p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
              Confronto con le tue corse
            </p>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-500">Miglior passo precedente</span>
              <span className="font-medium text-slate-700">
                {formatPace(bestPace)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Il tuo passo oggi</span>
              <span
                className={`font-semibold ${
                  isNewPB ? 'text-green-600' : 'text-slate-700'
                }`}
              >
                {formatPace(state.paceMinKm)}
              </span>
            </div>
          </div>
        )}

        {/* Sfide completate */}
        {state.completedChallenges.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
              Sfide completate 🏆
            </p>
            <div className="space-y-2">
              {state.completedChallenges.map((c, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center text-sm"
                >
                  <span className="text-slate-700">✓ {c.nome}</span>
                  <span className="font-semibold text-blue-600">
                    +{c.punteggio} pt
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between text-sm font-semibold">
              <span className="text-slate-700">Totale punti</span>
              <span className="text-blue-600">+{totalPoints} pt</span>
            </div>
          </div>
        )}

        {/* Storico corse sullo stesso percorso */}
        {sameRouteRuns.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
              Storico su questo percorso
            </p>
            <div className="space-y-2">
              {sameRouteRuns.map((r) => (
                <div
                  key={r.id}
                  className="flex justify-between text-sm text-slate-600"
                >
                  <span>
                    {new Date(r.data_inizio).toLocaleDateString('it-IT', {
                      day: '2-digit',
                      month: 'short',
                    })}
                  </span>
                  <span>{formatDuration(r.durata_secondi)}</span>
                  <span className="text-slate-400">
                    {formatPace(r.passo_medio)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="w-full h-14 rounded-2xl bg-blue-600 text-white text-lg font-semibold shadow-lg active:scale-[0.99]"
        >
          Torna alla mappa
        </button>
      </div>
    </div>
  );
}

function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-50 rounded-xl p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-lg font-bold text-slate-900 leading-tight">{value}</p>
    </div>
  );
}
