// src/lib/saveRun.ts
// Wrapper che converte il tracciato GPS dell'utente nel formato della
// tabella `runs` (geography LINESTRING via WKT) e fa l'insert su Supabase.
//
// Il salvataggio definitivo verrà richiamato dalla schermata corsa attiva
// quando l'utente preme "Salva" nella tendina riepilogo.
//
// L'API formale `runs` viene definita dal Backend in Sett. 3 (task
// "API salvataggio run + statistiche", Critica). Finché quell'endpoint
// non è pronto, questa funzione fa l'insert diretto via supabase-js,
// che è equivalente perché la tabella è esposta da Supabase Auto-API.

import { supabase } from './supabase';
import type { GpsPoint, Run, RunTrack } from '../types/run';

/** Converte un array di GpsPoint nel WKT LINESTRING accettato da PostGIS.
 *  PostGIS si aspetta "LINESTRING(lng lat, lng lat, ...)". */
export function trackToWkt(track: GpsPoint[]): string {
  if (track.length < 2) {
    throw new Error('Servono almeno 2 punti per creare un LINESTRING');
  }
  const coords = track.map((p) => `${p.lng} ${p.lat}`).join(', ');
  return `LINESTRING(${coords})`;
}

/** Converte un track in GeoJSON (utile per cache locale o invio JSON). */
export function trackToGeoJson(track: GpsPoint[]): RunTrack {
  return {
    type: 'LineString',
    coordinates: track.map((p) => [p.lng, p.lat]),
  };
}

export interface SaveRunPayload {
  user_id: string;
  route_id: string;
  track: GpsPoint[];
  durata: number;
  distanza_effettiva: number;
  passo_medio: number;
  velocita_media: number;
  data_inizio: string;
  data_fine: string;
  completata: boolean;
}

export async function saveRun(payload: SaveRunPayload): Promise<Run> {
  const { track, durata, distanza_effettiva, ...rest } = payload;
  const wkt = trackToWkt(track);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('runs')
    .insert({
      ...rest,
      durata_secondi: durata,
      distanza_effettiva_km: distanza_effettiva,
      // PostGIS converte automaticamente WKT in geography
      tracciato_gps: wkt,
    })
    .select()
    .single();

  if (error) throw error;
  return data as unknown as Run;
}
