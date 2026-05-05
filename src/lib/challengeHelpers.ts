// src/lib/challengeHelpers.ts
// Logica di valutazione delle condizioni di completamento delle sfide.
// Tutte le funzioni sono pure — nessuna dipendenza da React o Supabase.

export interface RunSnapshot {
  distanceKm: number;
  progressPercent: number;
  paceMinKm: number;
  durationSeconds: number;
}

/**
 * Restituisce la percentuale di avanzamento (0-100) di una sfida
 * dato il suo JSON di condizione e lo snapshot corrente della corsa.
 */
export function evaluateChallengeProgress(
  condition: Record<string, unknown>,
  snap: RunSnapshot,
): number {
  const val = condition.valore as number;
  switch (condition.tipo) {
    case 'distanza':
      return Math.min(100, (snap.distanceKm / val) * 100);
    case 'completamento':
      return Math.min(100, snap.progressPercent);
    case 'passo':
      // Passo: più basso è meglio — si considera completata quando il passo
      // medio è sotto la soglia per tutta la corsa.
      if (snap.paceMinKm <= 0 || snap.durationSeconds < 30) return 0;
      return snap.paceMinKm <= val ? 100 : Math.min(99, (val / snap.paceMinKm) * 100);
    case 'durata':
      return Math.min(100, (snap.durationSeconds / val) * 100);
    default:
      return 0;
  }
}

/** Descrizione leggibile della condizione di una sfida. */
export function conditionLabel(condition: Record<string, unknown>): string {
  const val = condition.valore as number;
  switch (condition.tipo) {
    case 'distanza':
      return `Percorri ${val} km`;
    case 'completamento':
      return `Completa ${val ?? 100}% del percorso`;
    case 'passo':
      return `Mantieni passo < ${val} min/km`;
    case 'durata':
      return `Corri per ${Math.round(val / 60)} min`;
    default:
      return 'Completa la sfida';
  }
}
