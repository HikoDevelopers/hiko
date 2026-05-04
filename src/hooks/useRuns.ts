import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'

type RunRow = Database['public']['Tables']['runs']['Row']

export function useRuns(userId: string | undefined) {
  return useQuery<RunRow[]>({
    queryKey: ['runs', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('runs')
        .select('*')
        .eq('user_id', userId as string)
        .order('data_inizio', { ascending: false })
      if (error) throw error
      return (data ?? []) as RunRow[]
    },
  })
}
