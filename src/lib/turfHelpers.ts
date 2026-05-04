// src/lib/turfHelpers.ts
// Task Sett. 3 — Frontend 1 — "Logica deviazione percorso (Turf.js)" (Alta)
//
// Calcoli geospaziali eseguiti in browser per la schermata corsa attiva.
// Tutti i calcoli sono locali: contattare il server ad ogni secondo
// sarebbe troppo lento e costoso (cfr. Documentazione Tecnica § 4 Turf.js).

import { lineString, point } from '@turf/helpers';
import length from '@turf/length';
import along from '@turf/along';
import nearestPointOnLine from '@turf/nearest-point-on-line';
import distance from '@turf/distance';

import type { GpsPoint } from '../types/run';
import type { LngLat, RoutePath } from '../types/route';

/** Soglia di default oltre la quale l'utente è considerato "fuori percorso". */
export const OFF_ROUTE_THRESHOLD_M = 30;

/** Converte un array di GpsPoint nel formato [lng, lat][] usato da Turf. */
export function gpsToCoords(points: GpsPoint[]): LngLat[] {
  return points.map((p) => [p.lng, p.lat]);
}

/**
 * Distanza percorsa in km lungo il tracciato GPS dell'utente.
 * Se ci sono < 2 punti restituisce 0.
 */
export function distanceCoveredKm(track: GpsPoint[]): number {
  if (track.length < 2) return 0;
  const line = lineString(gpsToCoords(track));
  return length(line, { units: 'kilometers' });
}

/**
 * Lunghezza totale del percorso ufficiale, in km.
 * Utile per la barra di completamento e il punteggio.
 */
export function routeLengthKm(routePath: RoutePath): number {
  if (routePath.coordinates.length < 2) return 0;
  return length(lineString(routePath.coordinates), { units: 'kilometers' });
}

export interface DeviationResult {
  /** Distanza in metri tra l'utente e il punto più vicino del percorso ufficiale. */
  distanceMeters: number;
  /** True se la distanza supera la soglia. */
  isOffRoute: boolean;
  /** Punto sul percorso più vicino all'utente (utile per disegnare l'helper line). */
  nearestPoint: LngLat;
}

/**
 * Calcola la deviazione dell'utente dal percorso ufficiale.
 * Usa nearestPointOnLine per trovare la proiezione più vicina.
 */
export function deviationFromRoute(
  user: GpsPoint,
  routePath: RoutePath | null | undefined,
  thresholdMeters: number = OFF_ROUTE_THRESHOLD_M
): DeviationResult {
  if (!routePath?.coordinates?.length) {
    return { distanceMeters: 0, isOffRoute: false, nearestPoint: [user.lng, user.lat] };
  }
  const route = lineString(routePath.coordinates);
  const userPoint = point([user.lng, user.lat]);
  const nearest = nearestPointOnLine(route, userPoint, { units: 'meters' });
  const distanceMeters = nearest.properties.dist as number; // unità: metri (units sopra)
  const [lng, lat] = nearest.geometry.coordinates as LngLat;

  return {
    distanceMeters,
    isOffRoute: distanceMeters > thresholdMeters,
    nearestPoint: [lng, lat],
  };
}

/**
 * Percentuale di completamento del percorso (0–100), basata sulla
 * proiezione della posizione utente sul percorso ufficiale.
 *
 * Usa la "location" lungo la linea calcolata da nearestPointOnLine
 * per stimare quanto si è già coperto del percorso ufficiale, indipendentemente
 * dalla distanza GPS effettivamente registrata (che può zigzagare).
 */
export function progressPercent(
  user: GpsPoint,
  routePath: RoutePath | null | undefined
): number {
  if (!routePath?.coordinates?.length) return 0;
  const totalKm = routeLengthKm(routePath);
  if (totalKm === 0) return 0;
  const route = lineString(routePath.coordinates);
  const userPoint = point([user.lng, user.lat]);
  const nearest = nearestPointOnLine(route, userPoint, { units: 'kilometers' });
  const coveredKm = nearest.properties.location as number; // distanza lungo la linea
  return Math.max(0, Math.min(100, (coveredKm / totalKm) * 100));
}

/**
 * Passo medio in min/km. Restituisce 0 se la distanza è troppo bassa.
 */
export function paceMinPerKm(
  distanceKm: number,
  durationSeconds: number
): number {
  if (distanceKm <= 0.01) return 0;
  const minutes = durationSeconds / 60;
  return minutes / distanceKm;
}

/**
 * Velocità media in km/h.
 */
export function averageSpeedKmh(
  distanceKm: number,
  durationSeconds: number
): number {
  if (durationSeconds <= 0) return 0;
  const hours = durationSeconds / 3600;
  return distanceKm / hours;
}

/**
 * Formatta il passo come "m'ss" (es. 5'42").
 * Necessario per mostrare il passo nella UI in modo leggibile.
 */
export function formatPace(paceMinKm: number): string {
  if (!isFinite(paceMinKm) || paceMinKm <= 0) return "—'—\"";
  const min = Math.floor(paceMinKm);
  const sec = Math.round((paceMinKm - min) * 60);
  // gestione carry su 60 secondi
  const finalMin = sec === 60 ? min + 1 : min;
  const finalSec = sec === 60 ? 0 : sec;
  return `${finalMin}'${String(finalSec).padStart(2, '0')}"`;
}

/**
 * Formatta una durata in secondi come "hh:mm:ss" o "mm:ss" se < 1h.
 */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/**
 * Restituisce il punto a una certa percentuale lungo il percorso.
 * Utile per posizionare marker di partenza/arrivo o di sfide.
 */
export function pointAtPercent(routePath: RoutePath, percent: number): LngLat {
  const totalKm = routeLengthKm(routePath);
  const distKm = (Math.max(0, Math.min(100, percent)) / 100) * totalKm;
  const route = lineString(routePath.coordinates);
  const p = along(route, distKm, { units: 'kilometers' });
  return p.geometry.coordinates as LngLat;
}

/**
 * Distanza in metri tra due punti generici (wrapper su Turf distance).
 * Utile per: "sei a X metri dal punto di partenza".
 */
export function distanceBetweenMeters(a: LngLat, b: LngLat): number {
  return distance(point(a), point(b), { units: 'meters' });
}
