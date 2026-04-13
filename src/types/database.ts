export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type RouteDifficulty = 1 | 2 | 3 | 4 | 5

export type TerrainType = 'asfalto' | 'sterrato' | 'misto' | 'trail' | 'pista'

export type RouteStatus = 'attivo' | 'bozza'

export type ChallengeType = 'personale' | 'community'

export type UserChallengeStatus = 'accettata' | 'in_corso' | 'completata'

export type FriendshipStatus = 'richiesta' | 'accettata' | 'rifiutata'

export interface Profile {
  id: string
  username: string
  avatar_url: string | null
  bio: string | null
  livello: number
  punteggio_totale: number
  km_totali: number
  corse_totali: number
  created_at: string
  updated_at: string
}

export interface Route {
  id: string
  nome: string
  descrizione: string | null
  path: Json
  difficolta: RouteDifficulty
  tipo_terreno: TerrainType
  distanza_km: number
  dislivello_m: number
  punto_partenza: Json
  punto_arrivo: Json
  created_by: string | null
  stato: RouteStatus
  created_at: string
}

export interface Run {
  id: string
  user_id: string
  route_id: string
  tracciato_gps: Json | null
  durata_secondi: number
  distanza_effettiva_km: number
  passo_medio: number
  velocita_media: number
  data_inizio: string
  data_fine: string
  completata: boolean
  created_at: string
}

export interface Challenge {
  id: string
  nome: string
  descrizione: string | null
  tipo: ChallengeType
  route_id: string | null
  condizione_completamento: Json
  punteggio: number
  difficolta: RouteDifficulty
  data_scadenza: string | null
  created_at: string
}

export interface UserChallenge {
  id: string
  user_id: string
  challenge_id: string
  stato: UserChallengeStatus
  data_accettazione: string
  data_completamento: string | null
  progresso: number
}

export interface Friendship {
  id: string
  user_id: string
  friend_id: string
  stato: FriendshipStatus
  data_richiesta: string
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'created_at' | 'updated_at' | 'livello' | 'punteggio_totale' | 'km_totali' | 'corse_totali'> & {
          livello?: number
          punteggio_totale?: number
          km_totali?: number
          corse_totali?: number
        }
        Update: Partial<Omit<Profile, 'id' | 'created_at'>>
      }
      routes: {
        Row: Route
        Insert: Omit<Route, 'id' | 'created_at'>
        Update: Partial<Omit<Route, 'id' | 'created_at'>>
      }
      runs: {
        Row: Run
        Insert: Omit<Run, 'id' | 'created_at'>
        Update: Partial<Omit<Run, 'id' | 'created_at'>>
      }
      challenges: {
        Row: Challenge
        Insert: Omit<Challenge, 'id' | 'created_at'>
        Update: Partial<Omit<Challenge, 'id' | 'created_at'>>
      }
      user_challenges: {
        Row: UserChallenge
        Insert: Omit<UserChallenge, 'id'>
        Update: Partial<Omit<UserChallenge, 'id'>>
      }
      friendships: {
        Row: Friendship
        Insert: Omit<Friendship, 'id'>
        Update: Partial<Omit<Friendship, 'id'>>
      }
    }
  }
}