import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap'
import { useJourney } from '../journey/JourneyContext'
import { scrollToStep } from '../journey/steps'
import { QuestionForm } from './QuestionForm'

const RADIUS = '24px 24px 24px 24px'
const FULL = 'inset(0px 0px 0px 0px round 28px 28px 0px 0px)'

/** Recorte que hace coincidir el panel con la tarjeta flotante (punto de partida del despliegue). */
function cardClip(panel: HTMLElement) {
  const card = document.getElementById('step-card')
  const p = panel.getBoundingClientRect()
  if (!card) return `inset(${p.height}px 0px 0px 0px round ${RADIUS})`
  const c = card.getBoundingClientRect()
  const top = Math.max(0, c.top - p.top)
  const left = Math.max(0, c.left - p.left)
  const right = Math.max(0, p.right - c.right)
  const bottom = Math.max(0, p.bottom - c.bottom)
  return `inset(${top}px ${right}px ${bottom}px ${left}px round ${RADIUS})`
}

/**
 * La tarjeta del paso se despliega y se convierte en la pregunta (y al cerrar se
 * repliega en ella). Es un diálogo modal: foco en el título, Escape para cerrar.
 */
export function QuestionPanel() {
  const { procedure, state, dispatch } = useJourney()
  const reduced = usePrefersReducedMotion()
  const open = state.questionOpen !== null
  const [mounted, setMounted] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const lastStage = useRef(0)
  if (state.questionOpen !== null) lastStage.current = state.questionOpen

  useEffect(() => {
    if (open) setMounted(true)
  }, [open])

  useGSAP(
    () => {
      if (!mounted || !panel.current) return
      const reduce = prefersReducedMotion()
      const scrim = '[data-scrim]'
      const content = '[data-content]'
      if (open) {
        const tl = gsap.timeline({ onComplete: () => heading.current?.focus({ preventScroll: true }) })
        if (reduce) {
          tl.set(panel.current, { clipPath: FULL }).fromTo([scrim, panel.current], { opacity: 0 }, { opacity: 1, duration: 0.2 })
        } else {
          // Morph en pantalla: ease-in-out. El contenido entra cuando el panel ya cubre.
          tl.set(content, { opacity: 0, y: 12 })
            .fromTo(panel.current, { clipPath: cardClip(panel.current) }, { clipPath: FULL, duration: 0.55, ease: 'power3.inOut' })
            .fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 0)
            .to(content, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }, 0.38)
        }
      } else {
        const tl = gsap.timeline({
          onComplete: () => {
            setMounted(false)
            // El foco vuelve a la tarjeta de la que salió la pregunta.
            document.querySelector<HTMLElement>('#step-card button')?.focus({ preventScroll: true })
          },
        })
        if (reduce) {
          tl.to([scrim, panel.current], { opacity: 0, duration: 0.2 })
        } else {
          tl.to(content, { opacity: 0, duration: 0.15, ease: 'power2.out' })
            .to(panel.current, { clipPath: cardClip(panel.current), duration: 0.45, ease: 'power3.inOut' }, 0.08)
            .to(scrim, { opacity: 0, duration: 0.35, ease: 'power2.out' }, 0.1)
            .to(panel.current, { opacity: 0, duration: 0.12 }, '>-0.05')
        }
      }
    },
    { scope: root, dependencies: [open, mounted] },
  )

  if (!mounted) return null

  const index = lastStage.current
  const stage = procedure.stages[index]
  const total = procedure.stages.length
  const answer = state.answers[stage.question.id]
  const isLast = index === total - 1
  const advanced = isLast ? state.finished : index < state.unlockedStage

  const close = () => dispatch({ type: 'closeQuestion' })
  const review = () => {
    close()
    scrollToStep(`paso-${index}-etapa`, reduced)
  }

  return (
    <div ref={root} className="fixed inset-0 z-40">
      <div data-scrim aria-hidden="true" className="absolute inset-0 bg-ink/35" onClick={answer ? close : undefined} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pregunta-titulo"
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation()
            close()
          }
        }}
        className="absolute inset-x-0 top-[max(4.75rem,10svh)] bottom-0 overflow-y-auto overscroll-contain bg-paper shadow-[0_-12px_40px_rgb(11_37_69/0.18)]"
        style={{ clipPath: FULL }}
      >
        <div data-content className="mx-auto flex min-h-full max-w-2xl flex-col px-6 pt-8 pb-10 sm:px-10 sm:pt-12">
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm font-semibold text-brand">
              Etapa {index + 1} de {total}: {stage.title}
            </p>
            <button
              type="button"
              onClick={close}
              className="press -mt-1 shrink-0 rounded-full px-3 py-1 text-sm font-semibold text-muted ring-1 ring-line transition-[background-color,transform] duration-150 hover-fine:bg-white"
            >
              {answer ? 'Cerrar' : 'Más tarde'}
            </button>
          </div>
          <h2
            id="pregunta-titulo"
            ref={heading}
            tabIndex={-1}
            className="mt-2 mb-7 text-3xl font-extrabold tracking-tight text-balance text-ink outline-none sm:text-4xl"
          >
            {stage.question.prompt}
          </h2>

          <QuestionForm
            key={stage.question.id}
            question={stage.question}
            answer={answer}
            onAnswer={(optionId, correct) => dispatch({ type: 'answer', questionId: stage.question.id, optionId, correct })}
            footer={
              advanced ? (
                <Button variant="dark" size="lg" onClick={close}>
                  Volver al recorrido
                </Button>
              ) : (
                <Button variant="dark" size="lg" onClick={() => dispatch({ type: 'advance', fromStage: index, totalStages: total })}>
                  {isLast ? 'Ver el resultado' : `Continuar con la etapa ${index + 2}`}
                </Button>
              )
            }
          />

          {!answer && (
            <button
              type="button"
              onClick={review}
              className="mt-auto self-start pt-10 text-sm font-semibold text-brand underline-offset-4 hover-fine:underline"
            >
              Repasar la etapa antes de responder
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
