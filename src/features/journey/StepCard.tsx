import { Button } from '../../components/ui/Button'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import type { Question } from '../handwashing/types'
import { useJourney } from './JourneyContext'
import type { Answer } from './journeyReducer'
import { scrollToStep, stepId, type Step } from './steps'

/**
 * Tarjeta flotante sobre la animación con el texto del paso activo.
 * - "Siguiente" avanza sin scroll (teclado, presentaciones).
 * - Al final de la etapa, la tarjeta se despliega en la pregunta (QuestionPanel parte de su rectángulo).
 * - Al volver a una etapa ya respondida, muestra el resultado.
 */
export function StepCard({ steps }: { steps: Step[] }) {
  const { procedure, state, active, dispatch } = useJourney()
  const reduced = usePrefersReducedMotion()
  if (active.kind === 'welcome') return null

  const stage = procedure.stages[active.stageIndex]
  if (!stage) return null
  const total = procedure.stages.length
  const idx = steps.findIndex((s) => s.id === stepId(active))
  const next = steps[idx + 1]
  const goNext = () => next && scrollToStep(next.id, reduced)
  const answer = state.answers[stage.question.id]
  const openQuestion = () => dispatch({ type: 'openQuestion', stage: active.stageIndex })

  let body
  if (active.kind === 'chapter') {
    body = (
      <>
        <p className="text-sm font-semibold text-brand">
          Etapa {active.stageIndex + 1} de {total}
        </p>
        <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-balance text-ink sm:text-4xl">{stage.title}</h2>
        <p className="mt-3 text-lg leading-snug text-pretty text-ink/80">«{stage.instruction}»</p>
        {answer && <ResultChip correct={answer.correct} />}
        <Actions onNext={goNext} label="Ver la primera acción" />
      </>
    )
  } else if (active.kind === 'beat') {
    const beat = stage.beats[active.beatIndex]
    body = (
      <>
        <p className="text-sm font-semibold text-muted tabular-nums">
          {stage.shortTitle}, acción {active.beatIndex + 1} de {stage.beats.length}
        </p>
        <h3 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{beat.title}</h3>
        <p className="mt-2 text-base leading-relaxed text-ink/80 sm:text-lg">{beat.text}</p>
        {beat.zones && (
          <p className="mt-2 text-sm font-semibold text-brand">Zona: {beat.zones.map((z) => procedure.zoneLabels[z]).join(', ')}</p>
        )}
        <Actions onNext={goNext} label={active.beatIndex === stage.beats.length - 1 ? 'Ir a la pregunta' : 'Siguiente acción'} />
      </>
    )
  } else if (answer) {
    body = <AnsweredSummary stageNumber={active.stageIndex + 1} question={stage.question} answer={answer} onOpen={openQuestion} onNext={next ? goNext : undefined} />
  } else {
    body = (
      <>
        <p className="text-sm font-semibold text-muted">Fin de la etapa {active.stageIndex + 1}</p>
        <h3 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Comprueba lo aprendido</h3>
        <p className="mt-2 text-base text-ink/80">{stage.question.prompt}</p>
        <div className="mt-4">
          <Button onClick={openQuestion}>Responder la pregunta</Button>
        </div>
      </>
    )
  }

  return (
    <section
      aria-label="Paso actual"
      className="pointer-events-none fixed inset-x-3 bottom-3 z-30 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[26rem] lg:bottom-10 lg:left-10 lg:w-[28rem]"
    >
      <div
        id="step-card"
        key={stepId(active)}
        aria-live="polite"
        className="step-in pointer-events-auto rounded-3xl bg-white/90 p-5 shadow-[0_10px_40px_rgb(11_37_69/0.14)] ring-1 ring-line/70 backdrop-blur-md sm:p-6"
      >
        {body}
      </div>
    </section>
  )
}

function Actions({ onNext, label }: { onNext: () => void; label: string }) {
  return (
    <div className="mt-4 flex items-center gap-3">
      <Button variant="dark" onClick={onNext}>
        {label}
      </Button>
      <span className="text-xs text-muted">o desplázate</span>
    </div>
  )
}

function ResultChip({ correct }: { correct: boolean }) {
  return (
    <p
      className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${
        correct ? 'bg-ok-soft text-ok' : 'bg-bad-soft text-bad'
      }`}
    >
      <span aria-hidden="true">{correct ? '✓' : '✕'}</span>
      Pregunta respondida: {correct ? 'correcta' : 'incorrecta'}
    </p>
  )
}

/** Resultado de la pregunta al volver a una etapa ya respondida. */
function AnsweredSummary({
  stageNumber,
  question,
  answer,
  onOpen,
  onNext,
}: {
  stageNumber: number
  question: Question
  answer: Answer
  onOpen: () => void
  onNext?: () => void
}) {
  const chosen = question.options.find((o) => o.id === answer.optionId)
  const correct = question.options.find((o) => o.id === question.correctOptionId)
  return (
    <>
      <p className="text-sm font-semibold text-muted">Tu resultado en la etapa {stageNumber}</p>
      <h3 className={`mt-1 flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl ${answer.correct ? 'text-ok' : 'text-bad'}`}>
        <span
          aria-hidden="true"
          className={`grid size-8 place-items-center rounded-full text-base text-white ${answer.correct ? 'bg-ok' : 'bg-bad'}`}
        >
          {answer.correct ? '✓' : '✕'}
        </span>
        {answer.correct ? 'Respuesta correcta' : 'Respuesta incorrecta'}
      </h3>
      <p className="mt-2 text-sm text-muted">{question.prompt}</p>
      <dl className="mt-2 space-y-1 text-sm text-ink">
        <div>
          <dt className="inline font-semibold">Respondiste: </dt>
          <dd className="inline">{chosen?.text}</dd>
        </div>
        {!answer.correct && (
          <div>
            <dt className="inline font-semibold">Correcta: </dt>
            <dd className="inline">{correct?.text}</dd>
          </div>
        )}
      </dl>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button variant={onNext ? 'quiet' : 'dark'} onClick={onOpen}>
          Ver la pregunta
        </Button>
        {onNext && (
          <Button variant="dark" onClick={onNext}>
            Siguiente etapa
          </Button>
        )}
      </div>
    </>
  )
}
