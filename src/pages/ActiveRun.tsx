// src/pages/ActiveRun.tsx
// Schermata "Corsa attiva" (Sett. 3, task Critica per Frontend 1).
// Si attiva alla pressione del tasto Inizia. Mostra:
//   - Mini-mappa della zona del percorso con tracciato evidenziato
//     e posizione utente in tempo reale
//   - Statistiche live: distanza, passo, tempo
//   - Avviso se si esce dal percorso (Turf.js)
//   - A fine corsa: tendina riepilogo con confronto con run passate
// (cfr. Documentazione Tecnica § 5 "Schermata corsa attiva").

import { useEffect, useMemo, useState } from 'react';

import { ActiveRunMap } from '../components/ActiveRunMap';
import { RunStats } from '../components/RunStats';
import { OffRouteBanner } from '../components/OffRouteBanner';
import { RunSummaryDrawer } from '../components/RunSummaryDrawer';

import { useGeolocation } from '../hooks/useGeolocation';
import { useRunStore } from '../stores/runStore';
import {
  averageSpeedKmh,
  deviationFromRoute,
  distanceCoveredKm,
  paceMinPerKm,
  progressPercent,
} from '../lib/turfHelpers';
import { saveRun } from '../lib/saveRun';

import type { Route } from '../types/route';

interface ActiveRunProps {
  /** Percorso scelto dalla schermata Lista percorsi / Dettaglio. */
  route: Route;
  /** ID dell'utente loggato (passato dall'AuthProvider del Frontend 2). */
  userId: string;
  /** Callback al termine del salvataggio (es. router push). */
  onFinish?: () => void;
}

export default function ActiveRun({ route, userId, onFinish }: ActiveRunProps) {
  // Geolocation API (alta precisione, watchPosition)
  const geo = useGeolocation({
    enabled: false,
    highAccuracy: true,
    minDistanceMeters: 3,
    timeout: 10000,
  });

  // Store globale Zustand
  const status = useRunStore((s) => s.status);
  const track = useRunStore((s) => s.track);
  const isOffRoute = useRunStore((s) => s.isOffRoute);
  const startRun = useRunStore((s) => s.startRun);
  const pauseRun = useRunStore((s) => s.pauseRun);
  const resumeRun = useRunStore((s) => s.resumeRun);
  const finishRun = useRunStore((s) => s.finishRun);
  const resetRun = useRunStore((s) => s.resetRun);
  const addPoint = useRunStore((s) => s.addPoint);
  const setOffRoute = useRunStore((s) => s.setOffRoute);
  const getDurationSeconds = useRunStore((s) => s.getDurationSeconds);

  // Tick del timer ogni secondo, indipendente dal GPS
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (status !== 'running') return;
    const id = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  // Ogni nuovo punto GPS accettato dall'hook lo si aggiunge allo store
  // e si ricalcola la deviazione dal percorso.
  useEffect(() => {
    if (status !== 'running') return;
    const last = geo.track[geo.track.length - 1];
    if (!last) return;

    addPoint(last);

    const dev = deviationFromRoute(last, route.path);
    setOffRoute(dev.isOffRoute);
  }, [geo.track, status, route.path, addPoint, setOffRoute]);

  // Calcoli derivati per la UI
  const durationSeconds = getDurationSeconds();
  // tick è qui solo per forzare il re-render ogni secondo
  void tick;

  const distanceKm = useMemo(() => distanceCoveredKm(track), [track]);
  const pace = useMemo(
    () => paceMinPerKm(distanceKm, durationSeconds),
    [distanceKm, durationSeconds]
  );
  const speedKmh = useMemo(
    () => averageSpeedKmh(distanceKm, durationSeconds),
    [distanceKm, durationSeconds]
  );
  const progress = useMemo(() => {
    const last = track[track.length - 1];
    return last ? progressPercent(last, route.path) : 0;
  }, [track, route.path]);
  const lastDevMeters = useMemo(() => {
    const last = track[track.length - 1];
    return last ? deviationFromRoute(last, route.path).distanceMeters : 0;
  }, [track, route.path]);

  // ---- Lifecycle: termine corsa + salvataggio ----
  const [showSummary, setShowSummary] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function handleStart() {
    geo.reset();
    geo.start();
    startRun(route);
  }

  function handlePause() {
    pauseRun();
  }

  function handleResume() {
    resumeRun();
  }

  function handleFinish() {
    finishRun();
    geo.stop();
    setShowSummary(true);
  }

  async function handleSave() {
    if (track.length < 2) {
      setSaveError('Tracciato GPS troppo corto per essere salvato');
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const startedAt = useRunStore.getState().startedAt ?? Date.now();
      await saveRun({
        user_id: userId,
        route_id: route.id,
        track,
        durata: durationSeconds,
        distanza_effettiva: Number(distanceKm.toFixed(3)),
        passo_medio: Number(pace.toFixed(2)),
        velocita_media: Number(speedKmh.toFixed(2)),
        data_inizio: new Date(startedAt).toISOString(),
        data_fine: new Date().toISOString(),
        completata: progress >= 95, // soglia "percorso completato"
      });
      resetRun();
      setShowSummary(false);
      onFinish?.();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Errore salvataggio');
    } finally {
      setSaving(false);
    }
  }

  function handleDiscard() {
    resetRun();
    setShowSummary(false);
    onFinish?.();
  }

  // ---- Render ----
  return (
    <div className="relative h-[100dvh] w-full bg-slate-100">
      <OffRouteBanner visible={isOffRoute} distanceMeters={lastDevMeters} />

      {/* Mini-mappa a tutto schermo, statistiche flottanti sotto */}
      <div className="absolute inset-0">
        <ActiveRunMap
          route={route}
          userPosition={geo.position}
          userTrack={track}
          isOffRoute={isOffRoute}
        />
      </div>

      {/* Stato permessi GPS */}
      {geo.permission === 'denied' && (
        <div className="absolute top-3 left-3 right-3 z-[1000] rounded-xl bg-red-600 text-white p-3 text-sm">
          Permesso geolocalizzazione negato. Per usare la corsa attiva,
          abilita la localizzazione nelle impostazioni del browser.
        </div>
      )}
      {geo.error && (
        <div className="absolute top-3 left-3 right-3 z-[1000] rounded-xl bg-amber-500 text-white p-3 text-sm">
          GPS: {geo.error.message}
        </div>
      )}

      {/* Pannello statistiche live + controlli */}
      <div className="absolute bottom-0 left-0 right-0 z-[900] p-3 space-y-3">
        <RunStats
          distanceKm={distanceKm}
          paceMinKm={pace}
          durationSeconds={durationSeconds}
          progressPercent={progress}
        />

        <div className="flex gap-2">
          {status === 'idle' && (
            <button
              type="button"
              onClick={handleStart}
              className="flex-1 h-14 rounded-2xl bg-blue-600 text-white text-lg font-semibold shadow-lg active:scale-[0.99]"
            >
              Inizia
            </button>
          )}
          {status === 'running' && (
            <>
              <button
                type="button"
                onClick={handlePause}
                className="flex-1 h-14 rounded-2xl bg-white text-slate-900 text-lg font-semibold shadow-md active:scale-[0.99]"
              >
                Pausa
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex-1 h-14 rounded-2xl bg-red-600 text-white text-lg font-semibold shadow-md active:scale-[0.99]"
              >
                Termina
              </button>
            </>
          )}
          {status === 'paused' && (
            <>
              <button
                type="button"
                onClick={handleResume}
                className="flex-1 h-14 rounded-2xl bg-blue-600 text-white text-lg font-semibold shadow-md"
              >
                Riprendi
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex-1 h-14 rounded-2xl bg-red-600 text-white text-lg font-semibold shadow-md"
              >
                Termina
              </button>
            </>
          )}
        </div>
      </div>

      <RunSummaryDrawer
        open={showSummary}
        onClose={handleDiscard}
        onSave={handleSave}
        distanceKm={distanceKm}
        durationSeconds={durationSeconds}
        paceMinKm={pace}
        averageSpeedKmh={speedKmh}
        progressPercent={progress}
        saving={saving}
      />

      {saveError && (
        <div
          role="alert"
          className="absolute top-3 left-3 right-3 z-[1200] rounded-xl bg-red-600 text-white p-3 text-sm"
        >
          {saveError}
        </div>
      )}
    </div>
  );
}
