// src/stores/runStore.ts
// Store Zustand per la corsa attiva. Centralizza i dati condivisi
// tra mappa, statistiche, timer e tendina riepilogo
// (cfr. Documentazione Tecnica § 4 Zustand: "Più semplice e leggero di Redux").

import { create } from 'zustand';
import type { GpsPoint, RunStatus } from '../types/run';
import type { Route } from '../types/route';

interface RunState {
  // -------- Dati della corsa in corso --------
  status: RunStatus;
  route: Route | null;
  track: GpsPoint[];
  /** epoch ms — momento in cui è stato premuto Inizia */
  startedAt: number | null;
  /** ms accumulati prima dell'ultimo resume (per gestire pause) */
  accumulatedMs: number;
  /** epoch ms dell'ultimo resume (per calcolare i ms correnti) */
  resumedAt: number | null;
  /** flag UI per mostrare l'avviso "fuori percorso" */
  isOffRoute: boolean;

  // -------- Azioni --------
  startRun: (route: Route) => void;
  pauseRun: () => void;
  resumeRun: () => void;
  finishRun: () => void;
  resetRun: () => void;
  addPoint: (point: GpsPoint) => void;
  setOffRoute: (off: boolean) => void;

  // -------- Selettori derivati --------
  /** Durata totale della corsa in secondi (gestendo le pause). */
  getDurationSeconds: () => number;
}

export const useRunStore = create<RunState>((set, get) => ({
  status: 'idle',
  route: null,
  track: [],
  startedAt: null,
  accumulatedMs: 0,
  resumedAt: null,
  isOffRoute: false,

  startRun: (route) => {
    const now = Date.now();
    set({
      status: 'running',
      route,
      track: [],
      startedAt: now,
      accumulatedMs: 0,
      resumedAt: now,
      isOffRoute: false,
    });
  },

  pauseRun: () => {
    const { status, resumedAt, accumulatedMs } = get();
    if (status !== 'running' || resumedAt === null) return;
    const delta = Date.now() - resumedAt;
    set({
      status: 'paused',
      accumulatedMs: accumulatedMs + delta,
      resumedAt: null,
    });
  },

  resumeRun: () => {
    if (get().status !== 'paused') return;
    set({ status: 'running', resumedAt: Date.now() });
  },

  finishRun: () => {
    const { status, resumedAt, accumulatedMs } = get();
    if (status === 'completed' || status === 'idle') return;
    const delta = status === 'running' && resumedAt ? Date.now() - resumedAt : 0;
    set({
      status: 'completed',
      accumulatedMs: accumulatedMs + delta,
      resumedAt: null,
    });
  },

  resetRun: () => {
    set({
      status: 'idle',
      route: null,
      track: [],
      startedAt: null,
      accumulatedMs: 0,
      resumedAt: null,
      isOffRoute: false,
    });
  },

  addPoint: (point) => {
    if (get().status !== 'running') return;
    set((state) => ({ track: [...state.track, point] }));
  },

  setOffRoute: (off) => set({ isOffRoute: off }),

  getDurationSeconds: () => {
    const { status, accumulatedMs, resumedAt } = get();
    if (status === 'idle') return 0;
    const live = status === 'running' && resumedAt ? Date.now() - resumedAt : 0;
    return Math.floor((accumulatedMs + live) / 1000);
  },
}));
