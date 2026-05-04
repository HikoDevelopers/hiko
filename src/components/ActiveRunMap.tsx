// src/components/ActiveRunMap.tsx
// Mini-mappa Leaflet per la schermata corsa attiva.
// Mostra: tracciato ufficiale del percorso, posizione utente in tempo reale,
// e (opzionale) il tracciato GPS già percorso dall'utente.
//
// Stack: react-leaflet + Leaflet + OpenStreetMap (cfr. Documentazione § 4).

import { memo, useEffect, useMemo } from 'react';
import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  useMap,
} from 'react-leaflet';
import type { LatLngExpression } from 'leaflet';

import type { GpsPoint } from '../types/run';
import type { Route } from '../types/route';

interface ActiveRunMapProps {
  route: Route;
  userPosition: GpsPoint | null;
  userTrack: GpsPoint[];
  isOffRoute: boolean;
}

/** Centra automaticamente la mappa sulla posizione utente quando aggiornata. */
function FollowUser({ position }: { position: GpsPoint | null }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView([position.lat, position.lng], map.getZoom(), {
        animate: true,
      });
    }
  }, [position, map]);
  return null;
}

export const ActiveRunMap = memo(function ActiveRunMap({
  route,
  userPosition,
  userTrack,
  isOffRoute,
}: ActiveRunMapProps) {
  // Conversione da [lng, lat] (PostGIS / GeoJSON) a [lat, lng] (Leaflet)
  const routeLatLng = useMemo<LatLngExpression[]>(
    () => (route.path?.coordinates ?? []).map(([lng, lat]) => [lat, lng]),
    [route.path],
  );
  const userLatLng = useMemo<LatLngExpression[]>(
    () => userTrack.map((p) => [p.lat, p.lng]),
    [userTrack],
  );

  // Punto iniziale per il primo render: punto di partenza del percorso.
  // Fallback a Milano se il punto di partenza non è disponibile.
  const startCoords = route.punto_partenza?.coordinates ?? [9.19, 45.4642];
  const initialCenter: LatLngExpression = [startCoords[1], startCoords[0]];

  return (
    <MapContainer
      center={initialCenter}
      zoom={16}
      scrollWheelZoom={false}
      className="h-full w-full rounded-2xl"
      style={{ touchAction: 'pan-y' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Tracciato ufficiale del percorso */}
      <Polyline
        positions={routeLatLng}
        pathOptions={{ color: '#2563eb', weight: 5, opacity: 0.85 }}
      />

      {/* Tracciato già percorso dall'utente */}
      {userLatLng.length > 1 && (
        <Polyline
          positions={userLatLng}
          pathOptions={{
            color: isOffRoute ? '#dc2626' : '#16a34a',
            weight: 4,
            opacity: 0.9,
            dashArray: isOffRoute ? '6 6' : undefined,
          }}
        />
      )}

      {/* Marker posizione utente live */}
      {userPosition && (
        <>
          <CircleMarker
            center={[userPosition.lat, userPosition.lng]}
            radius={8}
            pathOptions={{
              color: '#ffffff',
              weight: 3,
              fillColor: isOffRoute ? '#dc2626' : '#2563eb',
              fillOpacity: 1,
            }}
          />
          <FollowUser position={userPosition} />
        </>
      )}
    </MapContainer>
  );
})
