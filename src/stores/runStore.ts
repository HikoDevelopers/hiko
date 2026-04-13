import { create } from 'zustand'

interface RunState {
  isRunning: boolean
  routeId: string | null
  startTime: number | null
  elapsedSeconds: number
  distanceKm: number
  currentPace: number
  currentSpeed: number
  positions: [number, number][]
  startRun: (routeId: string) => void
  updatePosition: (lat: number, lng: number) => void
  updateStats: (distance: number, pace: number, speed: number) => void
  tick: () => void
  stopRun: () => void
  reset: () => void
}

export const useRunStore = create<RunState>((set, get) => ({
  isRunning: false,
  routeId: null,
  startTime: null,
  elapsedSeconds: 0,
  distanceKm: 0,
  currentPace: 0,
  currentSpeed: 0,
  positions: [],
  startRun: (routeId) =>
    set({
      isRunning: true,
      routeId,
      startTime: Date.now(),
      elapsedSeconds: 0,
      distanceKm: 0,
      currentPace: 0,
      currentSpeed: 0,
      positions: [],
    }),
  updatePosition: (lat, lng) =>
    set((state) => ({
      positions: [...state.positions, [lat, lng]],
    })),
  updateStats: (distance, pace, speed) =>
    set({ distanceKm: distance, currentPace: pace, currentSpeed: speed }),
  tick: () => {
    const { startTime } = get()
    if (startTime) {
      set({ elapsedSeconds: Math.floor((Date.now() - startTime) / 1000) })
    }
  },
  stopRun: () => set({ isRunning: false }),
  reset: () =>
    set({
      isRunning: false,
      routeId: null,
      startTime: null,
      elapsedSeconds: 0,
      distanceKm: 0,
      currentPace: 0,
      currentSpeed: 0,
      positions: [],
    }),
}))