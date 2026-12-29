import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { useJourney } from './JourneyContext'
import { READ_LINE, type Step } from './steps'

const line = `${READ_LINE * 100}%`

/**
 * Pista de scroll invisible: un bloque por paso. Al cruzar la línea de lectura
 * fija el paso activo (que mueve la ilustración y la tarjeta). También rellena el
 * segmento de la línea de tiempo según el avance dentro de cada etapa.
 */
export function StepTrack({ steps }: { steps: Step[] }) {
  const root = useRef<HTMLDivElement>(null)
  const { setActive, state, dispatch, procedure } = useJourney()
  const answersRef = useRef(state.answers)
  answersRef.current = state.answers

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      // Se crean de arriba abajo, en el orden de la página (requisito de refresh()).
      steps.forEach((step) => {
        const el = document.getElementById(step.id)
        if (!el) return
        ScrollTrigger.create({
          trigger: el,
          start: `top ${line}`,
          end: `bottom ${line}`,
          onToggle: (self) => self.isActive && setActive(step),
          // Al llegar al final de la etapa, la pregunta sube sola si falta responderla.
          // Se espera a que la tarjeta muestre la pregunta y luego se despliega desde ella.
          onEnter:
            step.kind === 'question'
              ? (self) => {
                  const qid = procedure.stages[step.stageIndex].question.id
                  window.setTimeout(() => {
                    if (self.isActive && !answersRef.current[qid]) dispatch({ type: 'openQuestion', stage: step.stageIndex })
                  }, 650)
                }
              : undefined,
        })
      })
      // Etapas aún no visibles (p. ej. tras repetir): su segmento vuelve a cero.
      const lastStage = steps.length ? steps[steps.length - 1].stageIndex : -1
      document.querySelectorAll<HTMLElement>('[data-timeline-fill]').forEach((el) => {
        if (Number(el.dataset.timelineFill) > lastStage) el.style.transform = 'scaleX(0)'
      })
      // Relleno de cada segmento de la línea de tiempo (scrub, sin renders de React).
      q('[data-stage-block]').forEach((block) => {
        const i = Number((block as HTMLElement).dataset.stageBlock)
        // La barra se monta después (al terminar la bienvenida): se busca al actualizar.
        let seg: HTMLElement | null = null
        let set: ((v: number) => void) | null = null
        const write = (p: number) => {
          if (!seg?.isConnected) {
            seg = document.querySelector<HTMLElement>(`[data-timeline-fill="${i}"]`)
            set = seg ? (gsap.quickSetter(seg, 'scaleX') as (v: number) => void) : null
          }
          set?.(p)
        }
        ScrollTrigger.create({
          trigger: block,
          start: `top ${line}`,
          end: `bottom ${line}`,
          onUpdate: (self) => write(self.progress),
          onRefresh: (self) => write(self.progress),
        })
      })
    },
    { scope: root, dependencies: [steps.length], revertOnUpdate: true },
  )

  const byStage = new Map<number, Step[]>()
  steps.forEach((s) => byStage.set(s.stageIndex, [...(byStage.get(s.stageIndex) ?? []), s]))

  return (
    <div ref={root} aria-hidden="true" className="relative z-0">
      {[...byStage.entries()].map(([stage, list]) => (
        <div key={stage} data-stage-block={stage}>
          {list.map((s) => (
            <div key={s.id} id={s.id} className={s.kind === 'beat' ? 'h-[90svh]' : s.kind === 'chapter' ? 'h-[80svh]' : 'h-[70svh]'} />
          ))}
        </div>
      ))}
      {/* Margen final para que el último bloque alcance la línea de lectura. */}
      <div className="h-[50svh]" />
    </div>
  )
}
