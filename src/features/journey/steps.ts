import type { Procedure } from '../handwashing/types'
import type { ActiveStep } from './JourneyContext'

export interface Step extends ActiveStep {
  id: string
}

/** Secuencia lineal de pasos visibles: presentación de etapa → acciones → pregunta. */
export function buildSteps(procedure: Procedure, unlockedStage: number): Step[] {
  const steps: Step[] = []
  procedure.stages.slice(0, unlockedStage + 1).forEach((stage, s) => {
    steps.push({ id: `paso-${s}-etapa`, kind: 'chapter', stageIndex: s, beatIndex: -1, scene: stage.introScene ?? stage.beats[0].scene })
    stage.beats.forEach((b, i) => steps.push({ id: `paso-${s}-${i}`, kind: 'beat', stageIndex: s, beatIndex: i, scene: b.scene }))
    steps.push({
      id: `paso-${s}-pregunta`,
      kind: 'question',
      stageIndex: s,
      beatIndex: stage.beats.length,
      scene: stage.beats[stage.beats.length - 1].scene,
    })
  })
  return steps
}

export const stepId = (a: ActiveStep) =>
  a.kind === 'chapter' ? `paso-${a.stageIndex}-etapa` : a.kind === 'question' ? `paso-${a.stageIndex}-pregunta` : `paso-${a.stageIndex}-${a.beatIndex}`

/** Línea de lectura: un paso está activo mientras su bloque cruza este punto del viewport. */
export const READ_LINE = 0.5

/** Desplaza la página hasta dejar el paso justo pasada la línea de lectura. */
export function scrollToStep(id: string, reduced: boolean) {
  const el = document.getElementById(id)
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * READ_LINE + 2
  window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' })
}
