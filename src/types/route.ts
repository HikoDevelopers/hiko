// src/types/route.ts
// Tipi del percorso, allineati con la tabella `routes` definita nella
// Documentazione Tecnica § 10. Schema database (struttura consigliata).

/** Coppia [longitudine, latitudine] usata da PostGIS / GeoJSON. */
export type LngLat = [number, number];

/** GeoJSON LineString del path del percorso (compatibile con PostGIS LINESTRING). */
export interface RoutePath {
  type: 'LineString';
  coordinates: LngLat[];
}

/** GeoJSON Point per partenza/arrivo (compatibile con PostGIS POINT). */
export interface RoutePoint {
  type: 'Point';
  coordinates: LngLat;
}

export type Difficolta = 1 | 2 | 3 | 4 | 5;
export type TipoTerreno = 'asfalto' | 'sterrato' | 'misto' | 'sentiero' | 'pista';
export type StatoRoute = 'attivo' | 'bozza';

/**
 * Riga della tabella `routes` (cfr. § 10 Schema database).
 * I campi geography sono qui rappresentati come GeoJSON che è ciò
 * che Supabase restituisce con st_asgeojson nelle query.
 */
export interface Route {
  id: string;
  nome: string;
  descrizione: string;
  path: RoutePath;
  difficolta: Difficolta;
  tipo_terreno: TipoTerreno;
  distanza_km: number;
  dislivello_m: number;
  punto_partenza: RoutePoint;
  punto_arrivo: RoutePoint;
  created_by: string;
  stato: StatoRoute;
}
