// src/hooks/useActiveChallenges.ts
// Restituisce le sfide attive (accettate/in_corso) dell'utente
// filtrate per il percorso corrente.
// Fail-silent: se le tabelle BE non esistono ancora restituisce [].

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export interface ActiveChallengeItem {
  id: string;
  userChallengeId: string;
  nome: string;
  descrizione: string | null;
  condizione_completamento: Record<string, unknown>;
  punteggio: number;
  progresso: number;
}

export function useActiveChallenges(
  userId: string | undefined,
  routeId: string | undefined,
) {
  return useQuery<ActiveChallengeItem[]>({
    queryKey: ['challenges', 'active', userId, routeId],
    enabled: !!userId && !!routeId,
    retry: false,
    staleTime: 30_000,
    queryFn: async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from('user_challenges')
        .select(
          'id, progresso, stato, challenges(id, nome, descrizione, condizione_completamento, punteggio, route_id)',
        )
        .eq('user_id', userId)
        .in('stato', ['accettata', 'in_corso']);

      // BE tables not ready yet — graceful fallback
      if (error) return [];

      return (data ?? [])
        .filter((row: any) => {
          const c = row.challenges;
          return c && (!c.route_id || c.route_id === routeId);
        })
        .map((row: any) => ({
          id: row.challenges.id as string,
          userChallengeId: row.id as string,
          nome: row.challenges.nome as string,
          descrizione: row.challenges.descrizione as string | null,
          condizione_completamento: row.challenges
            .condizione_completamento as Record<string, unknown>,
          punteggio: row.challenges.punteggio as number,
          progresso: (row.progresso as number) ?? 0,
        }));
    },
  });
}
