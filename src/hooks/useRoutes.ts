import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'

type RouteRow = Database['public']['Tables']['routes']['Row']

export function useRoutes() {
  return useQuery<RouteRow[]>({
    queryKey: ['routes', 'all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('routes')
        .select('*')
        .order('nome')
      if (error) throw error
      return (data ?? []) as RouteRow[]
    },
  })
}
