import { createContext, useCallback, useContext, useMemo, useReducer, useState, type ReactNode } from 'react'
import type { Procedure, SceneId } from '../handwashing/types'
import { initialJourney, journeyReducer, scoreOf, type JourneyAction, type JourneyState } from './journeyReducer'

/** Paso del recorrido que está en la línea de lectura (lo fija el scroll). */
export interface ActiveStep {
  kind: 'welcome' | 'chapter' | 'beat' | 'question'
  scene: SceneId
  stageIndex: number
  beatIndex: number
}

export const WELCOME_STEP: ActiveStep = { kind: 'welcome', scene: 'idle', stageIndex: -1, beatIndex: -1 }

interface JourneyValue {
  procedure: Procedure
  state: JourneyState
  dispatch: (a: JourneyAction) => void
  score: number
  active: ActiveStep
  setActive: (a: ActiveStep) => void
}

const JourneyCtx = createContext<JourneyValue | null>(null)

export function JourneyProvider({ procedure, children }: { procedure: Procedure; children: ReactNode }) {
  const [state, dispatch] = useReducer(journeyReducer, initialJourney)
  const [active, setActiveRaw] = useState<ActiveStep>(WELCOME_STEP)

  // Evita renders cuando el paso no cambia.
  const setActive = useCallback((a: ActiveStep) => {
    setActiveRaw((prev) =>
      prev.kind === a.kind && prev.stageIndex === a.stageIndex && prev.beatIndex === a.beatIndex && prev.scene === a.scene ? prev : a,
    )
  }, [])

  const value = useMemo(
    () => ({ procedure, state, dispatch, score: scoreOf(state.answers), active, setActive }),
    [procedure, state, active, setActive],
  )
  return <JourneyCtx.Provider value={value}>{children}</JourneyCtx.Provider>
}

export function useJourney() {
  const ctx = useContext(JourneyCtx)
  if (!ctx) throw new Error('useJourney debe usarse dentro de <JourneyProvider>')
  return ctx
}
