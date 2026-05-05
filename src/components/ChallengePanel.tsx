// src/components/ChallengePanel.tsx
// Pannello sfide mostrato durante la corsa attiva.
// Collassabile per non coprire la mappa.
// Scomparse automaticamente se non ci sono sfide attive.

import { useState } from 'react';
import type { ActiveChallengeItem } from '@/hooks/useActiveChallenges';
import {
  conditionLabel,
  evaluateChallengeProgress,
  type RunSnapshot,
} from '@/lib/challengeHelpers';

interface ChallengePanelProps {
  challenges: ActiveChallengeItem[];
  snap: RunSnapshot;
  /** IDs delle sfide appena completate (mostrano animazione +pt). */
  newlyCompleted: string[];
}

export function ChallengePanel({
  challenges,
  snap,
  newlyCompleted,
}: ChallengePanelProps) {
  const [collapsed, setCollapsed] = useState(false);

  if (challenges.length === 0) return null;

  const completedCount = challenges.filter(
    (c) => evaluateChallengeProgress(c.condizione_completamento, snap) >= 100,
  ).length;

  return (
    <div className="rounded-2xl bg-white/95 backdrop-blur shadow-md overflow-hidden">
      <button
        type="button"
        className="w-full flex items-center justify-between px-4 py-2.5 min-h-[44px]"
        onClick={() => setCollapsed((v) => !v)}
        aria-expanded={!collapsed}
      >
        <div className="flex items-center gap-2">
          <span aria-hidden>🏆</span>
          <span className="text-sm font-semibold text-slate-800">
            Sfide ({completedCount}/{challenges.length})
          </span>
        </div>
        <span className="text-slate-400 text-xs" aria-hidden>
          {collapsed ? '▲' : '▼'}
        </span>
      </button>

      {!collapsed && (
        <div className="px-4 pb-3 space-y-3">
          {challenges.map((c) => {
            const pct = evaluateChallengeProgress(
              c.condizione_completamento,
              snap,
            );
            const done = pct >= 100;
            const justDone = newlyCompleted.includes(c.id);

            return (
              <div key={c.id}>
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={`text-xs font-medium truncate max-w-[180px] ${
                      done ? 'text-green-700' : 'text-slate-700'
                    }`}
                  >
                    {done ? '✓ ' : ''}
                    {c.nome}
                    {justDone && (
                      <span className="ml-1 text-green-600 font-bold animate-pulse">
                        +{c.punteggio}pt
                      </span>
                    )}
                  </span>
                  <span className="text-[10px] text-slate-400 ml-2 shrink-0">
                    {Math.round(pct)}%
                  </span>
                </div>

                <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      done ? 'bg-green-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <p className="text-[10px] text-slate-400 mt-0.5">
                  {conditionLabel(c.condizione_completamento)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
