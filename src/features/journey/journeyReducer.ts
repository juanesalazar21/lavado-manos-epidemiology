export interface Answer {
  optionId: string
  correct: boolean
}

export interface JourneyState {
  /** Índice de la última etapa visible (-1: el recorrido no ha empezado). */
  unlockedStage: number
  answers: Record<string, Answer>
  /** Etapa cuya pregunta está abierta en la hoja inferior (null: ninguna). */
  questionOpen: number | null
  finished: boolean
}

export type JourneyAction =
  | { type: 'start' }
  | { type: 'openQuestion'; stage: number }
  | { type: 'closeQuestion' }
  | { type: 'answer'; questionId: string; optionId: string; correct: boolean }
  | { type: 'advance'; fromStage: number; totalStages: number }
  | { type: 'restart' }

export const initialJourney: JourneyState = { unlockedStage: -1, answers: {}, questionOpen: null, finished: false }

export function journeyReducer(state: JourneyState, action: JourneyAction): JourneyState {
  switch (action.type) {
    case 'start':
      return state.unlockedStage >= 0 ? state : { ...state, unlockedStage: 0 }
    case 'openQuestion':
      return state.finished ? state : { ...state, questionOpen: action.stage }
    case 'closeQuestion':
      return { ...state, questionOpen: null }
    case 'answer':
      // Una respuesta se registra una sola vez: no se puede contabilizar de nuevo.
      if (state.answers[action.questionId]) return state
      return {
        ...state,
        answers: { ...state.answers, [action.questionId]: { optionId: action.optionId, correct: action.correct } },
      }
    case 'advance': {
      const base = { ...state, questionOpen: null }
      if (action.fromStage >= action.totalStages - 1) return { ...base, finished: true }
      return { ...base, unlockedStage: Math.max(state.unlockedStage, action.fromStage + 1) }
    }
    case 'restart':
      return { ...initialJourney, unlockedStage: 0 }
  }
}

export const scoreOf = (answers: Record<string, Answer>) => Object.values(answers).filter((a) => a.correct).length
