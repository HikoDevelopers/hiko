import { useMapEvents } from 'react-leaflet'

interface MapClickHandlerProps {
  onDeselect: () => void
}

// Deseleziona il percorso quando l'utente clicca sulla mappa (non su un marker)
export default function MapClickHandler({ onDeselect }: MapClickHandlerProps) {
  useMapEvents({
    click: (e) => {
      const target = e.originalEvent.target as Element
      // .leaflet-interactive è la classe che Leaflet aggiunge a marker, polilinee, ecc.
      if (!target.closest('.leaflet-interactive')) {
        onDeselect()
      }
    },
  })
  return null
}
