// src/pages/ActiveRun.tsx
// Schermata "Corsa attiva" — Sett. 3 (GPS, mappa, stats) + Sett. 4 (sfide).
// Mostra:
//   - Mini-mappa con tracciato e posizione live
//   - Statistiche live (distanza, passo, tempo)
//   - Avviso fuori percorso (Turf.js)
//   - Pannello sfide attive con progress bar (Sett. 4)
//   - A fine corsa: tendina riepilogo → naviga a /riepilogo (Sett. 4)
// (cfr. Documentazione Tecnica § 5 "Schermata corsa attiva").

import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ActiveRunMap } from '../components/ActiveRunMap';
import { RunStats } from '../components/RunStats';
import { OffRouteBanner } from '../components/OffRouteBanner';
import { RunSummaryDrawer } from '../components/RunSummaryDrawer';
import { ChallengePanel } from '../components/ChallengePanel';

import { useGeolocation } from '../hooks/useGeolocation';
import { useActiveChallenges } from '../hooks/useActiveChallenges';
import { useRunStore } from '../stores/runStore';
import {
  averageSpeedKmh,
  deviationFromRoute,
  distanceCoveredKm,
  paceMinPerKm,
  progressPercent,
} from '../lib/turfHelpers';
import {
  evaluateChallengeProgress,
} from '../lib/challengeHelpers';
import { saveRun } from '../lib/saveRun';
import { supabase } from '../lib/supabase';

import type { Route } from '../types/route';
import type { PostRunState } from './PostRunSummary';

interface ActiveRunProps {
  route: Route;
  userId: string;
  onFinish?: () => void;
}

export default function ActiveRun({ route, userId, onFinish }: ActiveRunProps) {
  const navigate = useNavigate();

  // Geolocation API
  const geo = useGeolocation({
    enabled: false,
    highAccuracy: true,
    minDistanceMeters: 3,
    timeout: 10000,
  });

  // Store Zustand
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

  // Sfide attive per questo percorso
  const { data: activeChallenges = [] } = useActiveChallenges(userId, route.id);

  // Tick timer ogni secondo
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (status !== 'running') return;
    const id = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  // Aggiunta punto GPS + deviazione
  useEffect(() => {
    if (status !== 'running') return;
    const last = geo.track[geo.track.length - 1];
    if (!last) return;
    addPoint(last);
    const dev = deviationFromRoute(last, route.path);
    setOffRoute(dev.isOffRoute);
  }, [geo.track, status, route.path, addPoint, setOffRoute]);

  // Calcoli derivati
  const durationSeconds = getDurationSeconds();
  void tick;

  const distanceKm = useMemo(() => distanceCoveredKm(track), [track]);
  const pace = useMemo(
    () => paceMinPerKm(distanceKm, durationSeconds),
    [distanceKm, durationSeconds],
  );
  const speedKmh = useMemo(
    () => averageSpeedKmh(distanceKm, durationSeconds),
    [distanceKm, durationSeconds],
  );
  const progress = useMemo(() => {
    const last = track[track.length - 1];
    return last ? progressPercent(last, route.path) : 0;
  }, [track, route.path]);
  const lastDevMeters = useMemo(() => {
    const last = track[track.length - 1];
    return last ? deviationFromRoute(last, route.path).distanceMeters : 0;
  }, [track, route.path]);

  // ---- Rilevamento sfide appena completate ----
  const prevProgressRef = useRef<Record<string, number>>({});
  const [newlyCompleted, setNewlyCompleted] = useState<string[]>([]);

  const snap = useMemo(
    () => ({
      distanceKm,
      progressPercent: progress,
      paceMinKm: pace,
      durationSeconds,
    }),
    [distanceKm, progress, pace, durationSeconds],
  );

  useEffect(() => {
    if (status !== 'running' || activeChallenges.length === 0) return;
    activeChallenges.forEach((c) => {
      const prev = prevProgressRef.current[c.id] ?? 0;
      const curr = evaluateChallengeProgress(c.condizione_completamento, snap);
      if (prev < 100 && curr >= 100) {
        setNewlyCompleted((ids) => [...ids, c.id]);
        // Rimuovi il badge dopo 3 secondi
        setTimeout(
          () => setNewlyCompleted((ids) => ids.filter((id) => id !== c.id)),
          3000,
        );
      }
      prevProgressRef.current[c.id] = curr;
    });
  }, [snap, activeChallenges, status]);

  // ---- Salvataggio e navigazione ----
  const [showSummary, setShowSummary] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function handleStart() {
    geo.reset();
    geo.start();
    startRun(route);
  }

  function handlePause() { pauseRun(); }
  function handleResume() { resumeRun(); }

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
        completata: progress >= 95,
      });

      // Completa in Supabase le sfide raggiunte al 100%
      const completedChallenges = activeChallenges.filter(
        (c) => evaluateChallengeProgress(c.condizione_completamento, snap) >= 100,
      );
      await Promise.allSettled(
        completedChallenges.map((c) =>
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (supabase as any)
            .from('user_challenges')
            .update({
              stato: 'completata',
              data_completamento: new Date().toISOString(),
              progresso: 100,
            })
            .eq('id', c.userChallengeId),
        ),
      );

      resetRun();
      setShowSummary(false);

      // Naviga alla schermata riepilogo passando i dati via router state
      const summaryState: PostRunState = {
        routeName: route.nome,
        routeId: route.id,
        distanceKm: Number(distanceKm.toFixed(3)),
        durationSeconds,
        paceMinKm: Number(pace.toFixed(2)),
        speedKmh: Number(speedKmh.toFixed(2)),
        progressPercent: progress,
        completata: progress >= 95,
        completedChallenges: completedChallenges.map((c) => ({
          nome: c.nome,
          punteggio: c.punteggio,
        })),
      };
      navigate('/riepilogo', { state: summaryState });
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

      <div className="absolute inset-0">
        <ActiveRunMap
          route={route}
          userPosition={geo.position}
          userTrack={track}
          isOffRoute={isOffRoute}
        />
      </div>

      {/* Avvisi permessi GPS */}
      {geo.permission === 'denied' && (
        <div className="absolute top-3 left-3 right-3 z-[1000] rounded-xl bg-red-600 text-white p-3 text-sm">
          Permesso geolocalizzazione negato. Abilitalo nelle impostazioni del
          browser per usare la corsa attiva.
        </div>
      )}
      {geo.error && (
        <div className="absolute top-3 left-3 right-3 z-[1000] rounded-xl bg-amber-500 text-white p-3 text-sm">
          GPS: {geo.error.message}
        </div>
      )}

      {/* Pannello inferiore: sfide + stats + controlli */}
      <div className="absolute bottom-0 left-0 right-0 z-[900] p-3 space-y-3">
        {/* Sfide attive — visibili solo durante la corsa */}
        {status !== 'idle' && (
          <ChallengePanel
            challenges={activeChallenges}
            snap={snap}
            newlyCompleted={newlyCompleted}
          />
        )}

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
