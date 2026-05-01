// src/types/run.ts
// Tipi della corsa, allineati con la tabella `runs` definita nella
// Documentazione Tecnica § 10. Schema database.

import type { LngLat } from './route';

/** GeoJSON LineString del tracciato GPS effettivamente registrato. */
export interface RunTrack {
  type: 'LineString';
  coordinates: LngLat[];
}

/** Singolo punto GPS catturato durante la corsa, con timestamp per i calcoli di passo. */
export interface GpsPoint {
  lng: number;
  lat: number;
  /** epoch ms */
  timestamp: number;
  /** metri, opzionale (dipende dal device) */
  accuracy?: number;
  /** metri sul livello del mare, se disponibile */
  altitude?: number | null;
}

export type RunStatus = 'idle' | 'running' | 'paused' | 'completed';

/**
 * Riga della tabella `runs` (cfr. § 10 Schema database).
 * Usato sia in lettura sia per il payload di salvataggio post-corsa.
 */
export interface Run {
  id?: string;
  user_id: string;
  route_id: string;
  tracciato_gps: RunTrack;
  /** secondi */
  durata: number;
  /** km */
  distanza_effettiva: number;
  /** min/km — passo medio */
  passo_medio: number;
  /** km/h */
  velocita_media: number;
  data_inizio: string;
  data_fine: string;
  completata: boolean;
}
