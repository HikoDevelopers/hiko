import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Route } from '@/types/database'

// Percorsi mock attorno a Milano — usati quando il DB è vuoto o non raggiungibile
const MOCK_ROUTES: Route[] = [
  {
    id: 'mock-1',
    nome: 'Parco Sempione Loop',
    descrizione: 'Giro pianeggiante del parco, ideale per principianti e riscaldamenti.',
    path: null,
    difficolta: 1,
    tipo_terreno: 'misto',
    distanza_km: 3.2,
    dislivello_m: 15,
    punto_partenza: { type: 'Point', coordinates: [9.1733, 45.472] },
    punto_arrivo: { type: 'Point', coordinates: [9.1733, 45.472] },
    created_by: null,
    stato: 'attivo',
    created_at: new Date().toISOString(),
  },
  {
    id: 'mock-2',
    nome: 'Navigli Canal Run',
    descrizione: 'Corsa lungo i Navigli, tra storia e architettura milanese.',
    path: null,
    difficolta: 2,
    tipo_terreno: 'asfalto',
    distanza_km: 5.8,
    dislivello_m: 10,
    punto_partenza: { type: 'Point', coordinates: [9.1727, 45.4539] },
    punto_arrivo: { type: 'Point', coordinates: [9.1727, 45.4539] },
    created_by: null,
    stato: 'attivo',
    created_at: new Date().toISOString(),
  },
  {
    id: 'mock-3',
    nome: 'Monte Stella Trail',
    descrizione: 'Percorso collinare con salite e discese impegnative, per runner allenati.',
    path: null,
    difficolta: 4,
    tipo_terreno: 'sterrato',
    distanza_km: 4.5,
    dislivello_m: 120,
    punto_partenza: { type: 'Point', coordinates: [9.1441, 45.4782] },
    punto_arrivo: { type: 'Point', coordinates: [9.1441, 45.4782] },
    created_by: null,
    stato: 'attivo',
    created_at: new Date().toISOString(),
  },
  {
    id: 'mock-4',
    nome: 'Idroscalo Circuit',
    descrizione: 'Circuito pianeggiante attorno al lago, ottimo per le distanze lunghe.',
    path: null,
    difficolta: 2,
    tipo_terreno: 'asfalto',
    distanza_km: 7.2,
    dislivello_m: 5,
    punto_partenza: { type: 'Point', coordinates: [9.2797, 45.4476] },
    punto_arrivo: { type: 'Point', coordinates: [9.2797, 45.4476] },
    created_by: null,
    stato: 'attivo',
    created_at: new Date().toISOString(),
  },
  {
    id: 'mock-5',
    nome: 'Villa Reale Garden',
    descrizione: 'Percorso tranquillo nei giardini di Villa Reale, nel cuore della città.',
    path: null,
    difficolta: 3,
    tipo_terreno: 'misto',
    distanza_km: 2.1,
    dislivello_m: 8,
    punto_partenza: { type: 'Point', coordinates: [9.2022, 45.4654] },
    punto_arrivo: { type: 'Point', coordinates: [9.2022, 45.4654] },
    created_by: null,
    stato: 'attivo',
    created_at: new Date().toISOString(),
  },
  {
    id: 'mock-6',
    nome: 'Cenisio Sprint',
    descrizione: 'Percorso breve ma intenso nel quartiere Cenisio, con tratti impegnativi.',
    path: null,
    difficolta: 5,
    tipo_terreno: 'asfalto',
    distanza_km: 6.3,
    dislivello_m: 85,
    punto_partenza: { type: 'Point', coordinates: [9.158, 45.485] },
    punto_arrivo: { type: 'Point', coordinates: [9.158, 45.485] },
    created_by: null,
    stato: 'attivo',
    created_at: new Date().toISOString(),
  },
]

export function useFetchPercorsi() {
  return useQuery({
    queryKey: ['routes'],
    queryFn: async (): Promise<Route[]> => {
      const { data, error } = await supabase
        .from('routes')
        .select('*')
        .eq('stato', 'attivo')

      if (error) {
        console.warn('[useFetchPercorsi] DB non raggiungibile, uso mock:', error.message)
        return MOCK_ROUTES
      }
      return data && data.length > 0 ? data : MOCK_ROUTES
    },
    staleTime: 5 * 60 * 1000,
  })
}
