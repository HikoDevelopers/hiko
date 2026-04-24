import { memo, useMemo } from 'react'
import L from 'leaflet'
import { Marker, Tooltip } from 'react-leaflet'
import type { Route } from '@/types/database'
import { parseGeoPoint, DIFFICULTY_COLORS } from '@/utils/geoUtils'

interface PercorsoMarkerProps {
  percorso: Route
  isSelected: boolean
  onSelect: (id: string) => void
}

const SELECTED_COLOR = '#3b82f6'

function buildPinIcon(color: string, size: number): L.DivIcon {
  const h = Math.round(size * 1.4)
  return L.divIcon({
    html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 34" width="${size}" height="${h}">
      <path d="M12 1C7.2 1 3.5 4.7 3.5 9.5C3.5 16.5 12 26 12 26S20.5 16.5 20.5 9.5C20.5 4.7 16.8 1 12 1Z"
        fill="${color}" stroke="white" stroke-width="1.5"/>
      <circle cx="12" cy="9.5" r="3.8" fill="white" fill-opacity="0.9"/>
    </svg>`,
    className: 'hiko-marker',
    iconSize: [size, h],
    iconAnchor: [size / 2, h],
    tooltipAnchor: [0, -h],
  })
}

const PercorsoMarker = memo(function PercorsoMarker({
  percorso,
  isSelected,
  onSelect,
}: PercorsoMarkerProps) {
  const position = useMemo(
    () => parseGeoPoint(percorso.punto_partenza),
    [percorso.punto_partenza],
  )

  const icon = useMemo(() => {
    const color = isSelected
      ? SELECTED_COLOR
      : (DIFFICULTY_COLORS[percorso.difficolta] ?? '#6b7280')
    const size = isSelected ? 38 : 28
    return buildPinIcon(color, size)
  }, [isSelected, percorso.difficolta])

  if (!position) return null

  return (
    <Marker
      position={position}
      icon={icon}
      zIndexOffset={isSelected ? 1000 : 0}
      eventHandlers={{
        click: () => onSelect(percorso.id),
      }}
    >
      <Tooltip direction="top" permanent={false}>
        <strong style={{ fontSize: 13 }}>{percorso.nome}</strong>
      </Tooltip>
    </Marker>
  )
})

export default PercorsoMarker
