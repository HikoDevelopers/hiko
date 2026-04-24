import type { Json } from '@/types/database'

export function parseGeoPoint(punto: Json): [number, number] | null {
  if (punto === null || typeof punto !== 'object' || Array.isArray(punto)) return null
  const p = punto as Record<string, unknown>
  // GeoJSON: { "type": "Point", "coordinates": [lng, lat] }
  if (p.type === 'Point' && Array.isArray(p.coordinates) && p.coordinates.length >= 2) {
    const lng = Number(p.coordinates[0])
    const lat = Number(p.coordinates[1])
    if (isFinite(lat) && isFinite(lng)) return [lat, lng] // Leaflet: [lat, lng]
  }
  return null
}

export const DIFFICULTY_COLORS: Record<number, string> = {
  1: '#22c55e',
  2: '#16a34a',
  3: '#eab308',
  4: '#f97316',
  5: '#ef4444',
}

export const DIFFICULTY_LABELS: Record<number, string> = {
  1: 'Molto Facile',
  2: 'Facile',
  3: 'Intermedio',
  4: 'Difficile',
  5: 'Molto Difficile',
}

export const TERRAIN_LABELS: Record<string, string> = {
  asfalto: 'Asfalto',
  sterrato: 'Sterrato',
  misto: 'Misto',
  trail: 'Trail',
  pista: 'Pista',
}
