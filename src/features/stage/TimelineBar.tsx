import type React from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { useJourney } from '../journey/JourneyContext'
import { scrollToStep } from '../journey/steps'

// Valor inicial constante: React no lo vuelve a escribir, así no pisa el scaleX de GSAP.
const FILL_START = { transform: 'scaleX(0)' }

type DotState = 'done' | 'current' | 'next' | 'locked'

/**
 * Línea de tiempo por pasos: un punto por acción y un rombo por pregunta.
 * Indica en qué paso del scroll vas y permite saltar a cualquier paso ya disponible.
 * El relleno continuo de cada etapa (scaleX) lo escribe StepTrack con el scroll.
 */
export function TimelineBar() {
  const { procedure, state, active } = useJourney()
  const reduced = usePrefersReducedMotion()

  // Posición global del paso activo, para el contador "paso X de N".
  const sizes = procedure.stages.map((s) => s.beats.length + 1)
  const totalSteps = sizes.reduce((a, b) => a + b, 0)
  const before = sizes.slice(0, Math.max(0, active.stageIndex)).reduce((a, b) => a + b, 0)
  const current = active.kind === 'chapter' ? before : before + active.beatIndex + 1

  const stateOf = (stage: number, slot: number): DotState => {
    if (stage > state.unlockedStage) return 'locked'
    if (stage < active.stageIndex) return 'done'
    if (stage > active.stageIndex) return 'next'
    const pos = active.kind === 'chapter' ? -1 : active.beatIndex
    return slot < pos ? 'done' : slot === pos ? 'current' : 'next'
  }

  return (
    <nav aria-label="Progreso del recorrido" className="pointer-events-none fixed inset-x-0 top-0 z-30 px-2 pt-2 sm:px-6 sm:pt-4">
      <div className="pointer-events-auto mx-auto flex max-w-4xl items-center gap-3 rounded-2xl bg-white/80 px-3 py-2 ring-1 ring-line/60 backdrop-blur-md sm:gap-5 sm:px-5 sm:py-2.5">
        <ol className="flex min-w-0 flex-1 gap-3 sm:gap-4">
          {procedure.stages.map((s, i) => {
            const answer = state.answers[s.question.id]
            const isCurrent = active.stageIndex === i
            const unlocked = i <= state.unlockedStage
            return (
              // En móvil la etapa actual se expande con sus puntos y las demás quedan como un riel corto.
              <li
                key={s.id}
                className="min-w-0 basis-0 grow-(--g) transition-[flex-grow] duration-500 ease-[var(--ease-out)] sm:grow-(--g-sm)"
                style={{ '--g': isCurrent ? 9 : 1.4, '--g-sm': s.beats.length + 1 } as React.CSSProperties}
              >
                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() => scrollToStep(`paso-${i}-etapa`, reduced)}
                  className={`block max-w-full truncate rounded text-left text-[11px] transition-colors duration-200 disabled:cursor-default sm:text-xs ${
                    isCurrent ? 'font-bold text-ink' : unlocked ? 'text-muted hover-fine:text-ink' : 'text-muted/60'
                  }`}
                >
                  <span className="tabular-nums">{i + 1}</span>
                  <span className={isCurrent ? '' : 'max-sm:sr-only'}> {s.shortTitle}</span>
                  <span className="sr-only">{answer ? ', completada' : isCurrent ? ', en curso' : unlocked ? '' : ', bloqueada'}</span>
                </button>

                <div className={`relative mt-1 flex h-6 items-center justify-between ${isCurrent ? '' : 'max-sm:justify-end'}`}>
                  {/* Riel y relleno continuo de la etapa */}
                  <div aria-hidden="true" className="absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 overflow-hidden rounded-full bg-line">
                    <div data-timeline-fill={i} className="absolute inset-0 origin-left bg-brand/70" style={FILL_START} />
                  </div>
                  {s.beats.map((b, k) => (
                    <Dot
                      compactHidden={!isCurrent}
                      key={b.id}
                      state={stateOf(i, k)}
                      label={`Etapa ${i + 1}, acción ${k + 1}: ${b.title}`}
                      onClick={() => scrollToStep(`paso-${i}-${k}`, reduced)}
                    />
                  ))}
                  <Dot
                    question
                    state={stateOf(i, s.beats.length)}
                    result={answer ? (answer.correct ? 'ok' : 'bad') : undefined}
                    label={`Etapa ${i + 1}, pregunta${answer ? (answer.correct ? ' (correcta)' : ' (incorrecta)') : ''}`}
                    onClick={() => scrollToStep(`paso-${i}-pregunta`, reduced)}
                  />
                </div>
              </li>
            )
          })}
        </ol>
        <p className="shrink-0 text-right text-xs font-semibold text-muted tabular-nums" aria-live="off">
          <span className="text-sm font-extrabold text-ink sm:text-lg">{current}</span>/{totalSteps}
          <span className="sr-only"> pasos</span>
        </p>
      </div>
    </nav>
  )
}

function Dot({
  state,
  label,
  onClick,
  question = false,
  result,
  compactHidden = false,
}: {
  state: DotState
  label: string
  onClick: () => void
  question?: boolean
  result?: 'ok' | 'bad'
  compactHidden?: boolean
}) {
  const fill =
    result === 'ok'
      ? 'bg-ok'
      : result === 'bad'
        ? 'bg-bad'
        : state === 'current'
          ? 'bg-white ring-[3px] ring-brand'
          : state === 'done'
            ? 'bg-brand'
            : state === 'next'
              ? 'bg-white ring-2 ring-brand/35'
              : 'bg-line'
  return (
    <button
      type="button"
      disabled={state === 'locked'}
      onClick={onClick}
      aria-label={label}
      aria-current={state === 'current' ? 'step' : undefined}
      className={`group relative z-10 grid size-6 shrink-0 place-items-center rounded-full disabled:cursor-default ${compactHidden ? 'max-sm:hidden' : ''}`}
    >
      <span
        className={`block transition-[transform,background-color,box-shadow] duration-300 ease-[var(--ease-out)] ${fill} ${
          question ? 'size-2.5 rotate-45 rounded-[2px]' : 'size-2.5 rounded-full'
        } ${state === 'current' ? (question ? 'scale-150' : 'scale-[1.6]') : 'group-enabled:hover-fine:scale-125'} ${
          result && state === 'current' ? 'ring-2 ring-ink/50 ring-offset-1' : ''
        }`}
      />
    </button>
  )
}
