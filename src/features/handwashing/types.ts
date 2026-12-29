/**
 * Modelo de contenido de un procedimiento educativo.
 * Los componentes solo dependen de estos tipos: el texto, las preguntas y las
 * respuestas viven en /data y pueden sustituirse sin tocar la presentación.
 */

/** Escenas disponibles en la ilustración central (ver illustration/scenes.ts). */
export type SceneId =
  | 'idle'
  | 'faucet-on'
  | 'wet'
  | 'soap'
  | 'palms'
  | 'interlace'
  | 'dorsum'
  | 'thumbs'
  | 'tips'
  | 'rinse'
  | 'rinse-clean'
  | 'towel'
  | 'drying'
  | 'done'

/** Zonas de la mano que el mapa de cobertura puede resaltar. */
export type ZoneId = 'palmas' | 'entre-dedos' | 'dorso' | 'pulgares' | 'puntas'

export interface Beat {
  id: string
  /** Escena que la ilustración muestra mientras este paso está en pantalla. */
  scene: SceneId
  title: string
  text: string
  /** Zonas de la mano que trabaja este paso (opcional). */
  zones?: ZoneId[]
}

export interface QuestionOption {
  id: string
  text: string
}

export interface Question {
  id: string
  prompt: string
  options: QuestionOption[]
  correctOptionId: string
  /** Explicación breve que se muestra tras responder. */
  explanation: string
}

export interface Stage {
  id: string
  /** Nombre corto para la barra de progreso. */
  shortTitle: string
  title: string
  /** Instrucción principal de la etapa (texto oficial a validar). */
  instruction: string
  /** Escena al presentar la etapa (por defecto, la de su primera acción). */
  introScene?: SceneId
  beats: Beat[]
  question: Question
}

export interface ResultMessage {
  /** Puntuación mínima (inclusive) para mostrar este mensaje. */
  minScore: number
  title: string
  text: string
}

export interface Procedure {
  id: string
  /** Institución y área responsable, en una línea. */
  eyebrow: string
  title: string
  lead: string
  disclaimer: string
  zoneLabels: Record<ZoneId, string>
  stages: Stage[]
  /** Ordenados de mayor a menor minScore. */
  results: ResultMessage[]
}
