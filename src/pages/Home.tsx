import { useState } from 'react'
import MapContainer from '@/components/Map/MapContainer'
import MapClickHandler from '@/components/Map/MapClickHandler'
import PercorsoMarker from '@/components/Map/PercorsoMarker'
import PercorsoDrawer from '@/components/Map/PercorsoDrawer'
import { useFetchPercorsi } from '@/hooks/useFetchPercorsi'

export default function Home() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const { data: percorsi = [], isLoading } = useFetchPercorsi()

  const selectedPercorso = percorsi.find((p) => p.id === selectedId) ?? null

  function handleSelect(id: string) {
    // Clic sullo stesso marker lo deseleziona (toggle)
    setSelectedId((prev) => (prev === id ? null : id))
  }

  function handleDeselect() {
    setSelectedId(null)
  }

  return (
    <div style={{ position: 'relative', height: 'calc(100vh - 64px)', width: '100%' }}>
      {/* Toast caricamento */}
      {isLoading && (
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1100,
            background: '#ffffff',
            padding: '8px 18px',
            borderRadius: 20,
            boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
            fontSize: 13,
            color: '#6b7280',
            whiteSpace: 'nowrap',
          }}
        >
          Caricamento percorsi...
        </div>
      )}

      {/* Mappa con markers */}
      <MapContainer>
        <MapClickHandler onDeselect={handleDeselect} />
        {percorsi.map((percorso) => (
          <PercorsoMarker
            key={percorso.id}
            percorso={percorso}
            isSelected={percorso.id === selectedId}
            onSelect={handleSelect}
          />
        ))}
      </MapContainer>

      {/* Drawer dettaglio percorso (fuori dalla mappa, position: fixed) */}
      <PercorsoDrawer
        percorso={selectedPercorso}
        isOpen={selectedId !== null}
        onClose={handleDeselect}
      />
    </div>
  )
}
