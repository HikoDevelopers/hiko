// src/hooks/useGeolocation.ts
// Task Sett. 3 — Frontend 1 — "Geolocation API + tracking posizione" (Critica)
//
// Hook React per il tracking GPS continuo durante la corsa.
// Usa la Geolocation API del browser (watchPosition) per ricevere
// aggiornamenti di posizione in tempo reale.
//
// Limitazioni note (cfr. Documentazione Tecnica § 2 Criticità):
//  - GPS in background non affidabile su iOS (web app).
//  - Per ridurre il problema, l'app è una PWA e la pagina ActiveRun
//    deve restare in primo piano durante la corsa.

import { useCallback, useEffect, useRef, useState } from 'react';
import type { GpsPoint } from '../types/run';

export type GeolocationPermission = 'unknown' | 'granted' | 'denied' | 'prompt';

export interface UseGeolocationOptions {
  /** Se true, parte automaticamente al mount. Default: false. */
  enabled?: boolean;
  /** Forza GPS ad alta precisione. Default: true. */
  highAccuracy?: boolean;
  /** Timeout per ogni rilevazione (ms). Default: 10000. */
  timeout?: number;
  /** Età massima della posizione cached (ms). Default: 0 = sempre fresca. */
  maximumAge?: number;
  /** Distanza minima in metri tra un punto e il successivo per registrarlo.
   *  Filtra il "rumore GPS" da fermo. Default: 3 metri. */
  minDistanceMeters?: number;
}

export interface UseGeolocationReturn {
  /** Ultima posizione ricevuta dal device. */
  position: GpsPoint | null;
  /** Errore Geolocation (se presente). */
  error: GeolocationPositionError | null;
  /** Stato del permesso (Permissions API). */
  permission: GeolocationPermission;
  /** True se il watch è attivo. */
  isWatching: boolean;
  /** Storico completo dei punti accettati (filtrati per minDistance). */
  track: GpsPoint[];
  /** Avvia il tracking. */
  start: () => void;
  /** Ferma il tracking (mantiene il track già registrato). */
  stop: () => void;
  /** Azzera il track. */
  reset: () => void;
}

/** Distanza in metri tra due punti GPS, formula haversine.
 *  Inline qui per non dipendere da Turf.js solo per il filtro rumore. */
function haversineMeters(a: GpsPoint, b: GpsPoint): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  return R * c;
}

export function useGeolocation(
  options: UseGeolocationOptions = {}
): UseGeolocationReturn {
  const {
    enabled = false,
    highAccuracy = true,
    timeout = 10000,
    maximumAge = 0,
    minDistanceMeters = 3,
  } = options;

  const [position, setPosition] = useState<GpsPoint | null>(null);
  const [error, setError] = useState<GeolocationPositionError | null>(null);
  const [permission, setPermission] = useState<GeolocationPermission>('unknown');
  const [isWatching, setIsWatching] = useState(false);
  const [track, setTrack] = useState<GpsPoint[]>([]);

  const watchIdRef = useRef<number | null>(null);
  const lastAcceptedRef = useRef<GpsPoint | null>(null);

  // Permissions API: legge lo stato del permesso senza chiederlo.
  useEffect(() => {
    if (!('permissions' in navigator)) return;
    let cancelled = false;
    navigator.permissions
      .query({ name: 'geolocation' as PermissionName })
      .then((status) => {
        if (cancelled) return;
        setPermission(status.state as GeolocationPermission);
        status.onchange = () => {
          setPermission(status.state as GeolocationPermission);
        };
      })
      .catch(() => {
        // Permissions API non supportata: nessun problema, lo stato resta 'unknown'.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePosition = useCallback(
    (p: GeolocationPosition) => {
      const point: GpsPoint = {
        lng: p.coords.longitude,
        lat: p.coords.latitude,
        timestamp: p.timestamp,
        accuracy: p.coords.accuracy,
        altitude: p.coords.altitude,
      };
      setPosition(point);
      setError(null);

      const last = lastAcceptedRef.current;
      if (!last || haversineMeters(last, point) >= minDistanceMeters) {
        lastAcceptedRef.current = point;
        setTrack((prev) => [...prev, point]);
      }
    },
    [minDistanceMeters]
  );

  const handleError = useCallback((err: GeolocationPositionError) => {
    setError(err);
  }, []);

  const start = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setError({
        code: 2,
        message: 'Geolocation API non supportata da questo browser',
        PERMISSION_DENIED: 1,
        POSITION_UNAVAILABLE: 2,
        TIMEOUT: 3,
      } as GeolocationPositionError);
      return;
    }
    if (watchIdRef.current !== null) return; // già attivo

    const id = navigator.geolocation.watchPosition(
      handlePosition,
      handleError,
      {
        enableHighAccuracy: highAccuracy,
        timeout,
        maximumAge,
      }
    );
    watchIdRef.current = id;
    setIsWatching(true);
  }, [handlePosition, handleError, highAccuracy, timeout, maximumAge]);

  const stop = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsWatching(false);
  }, []);

  const reset = useCallback(() => {
    setTrack([]);
    lastAcceptedRef.current = null;
  }, []);

  // Avvio automatico se enabled = true.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- avvio GPS in risposta a prop esterna, non loop cascata
    if (enabled) start();
    return () => stop();
  }, [enabled, start, stop]);

  return { position, error, permission, isWatching, track, start, stop, reset };
}
