import { useNavigate } from 'react-router-dom'
import type { Route } from '@/types/database'
import { DIFFICULTY_COLORS, DIFFICULTY_LABELS, TERRAIN_LABELS } from '@/utils/geoUtils'
import styles from './PercorsoDrawer.module.css'

interface PercorsoDrawerProps {
  percorso: Route | null
  isOpen: boolean
  onClose: () => void
}

export default function PercorsoDrawer({ percorso, isOpen, onClose }: PercorsoDrawerProps) {
  const navigate = useNavigate()

  return (
    <div
      className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={percorso ? `Dettagli: ${percorso.nome}` : 'Dettagli percorso'}
    >
      <div className={styles.handle} />

      {percorso && (
        <div className={styles.content}>
          {/* Header: nome + chiudi */}
          <div className={styles.header}>
            <div className={styles.titleRow}>
              <h2 className={styles.title}>{percorso.nome}</h2>
              <button className={styles.closeBtn} onClick={onClose} aria-label="Chiudi">
                ✕
              </button>
            </div>
            <span
              className={styles.badge}
              style={{ backgroundColor: DIFFICULTY_COLORS[percorso.difficolta] ?? '#6b7280' }}
            >
              {DIFFICULTY_LABELS[percorso.difficolta] ?? 'N/D'}
            </span>
          </div>

          {/* Statistiche principali */}
          <div className={styles.stats}>
            <div className={styles.statItem}>
              <span className={styles.statIcon}>📏</span>
              <span className={styles.statValue}>{percorso.distanza_km.toFixed(1)} km</span>
              <span className={styles.statLabel}>Distanza</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statIcon}>⛰️</span>
              <span className={styles.statValue}>{percorso.dislivello_m} m</span>
              <span className={styles.statLabel}>Dislivello</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statIcon}>🌍</span>
              <span className={styles.statValue}>
                {TERRAIN_LABELS[percorso.tipo_terreno] ?? percorso.tipo_terreno}
              </span>
              <span className={styles.statLabel}>Terreno</span>
            </div>
          </div>

          {/* Descrizione */}
          {percorso.descrizione && (
            <p className={styles.description}>{percorso.descrizione}</p>
          )}

          {/* CTA — preparato per Task 5 (ActiveRun) */}
          <button
            className={styles.ctaBtn}
            onClick={() => navigate(`/corsa/${percorso.id}`)}
          >
            Avvia Percorso →
          </button>
        </div>
      )}
    </div>
  )
}
