import type { ReactNode } from 'react'
import { MapContainer as LeafletMapContainer, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { MAP_CONFIG } from '@/config/mapConfig'
import styles from './MapContainer.module.css'

interface MapContainerProps {
  center?: [number, number]
  zoom?: number
  children?: ReactNode
}

export default function MapContainer({
  center = MAP_CONFIG.defaultCenter,
  zoom = MAP_CONFIG.defaultZoom,
  children,
}: MapContainerProps) {
  return (
    <div className={styles.mapWrapper} style={{ touchAction: 'pan-y' }}>
      <LeafletMapContainer
        center={center}
        zoom={zoom}
        minZoom={MAP_CONFIG.minZoom}
        maxZoom={MAP_CONFIG.maxZoom}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          url={MAP_CONFIG.tileUrl}
          attribution={MAP_CONFIG.tileAttribution}
        />
        {children}
      </LeafletMapContainer>
    </div>
  )
}
