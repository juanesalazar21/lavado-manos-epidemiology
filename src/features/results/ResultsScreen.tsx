import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Sheet } from '../../components/ui/Sheet'
import { useJourney } from '../journey/JourneyContext'
import { AnswerSummary } from './AnswerSummary'
import { ScoreRing } from './ScoreRing'

/** Resultado final a pantalla completa. */
export function ResultsScreen({ onRestart }: { onRestart: () => void }) {
  const { procedure, state, score } = useJourney()
  const heading = useRef<HTMLHeadingElement>(null)
  const [ring, setRing] = useState(false)
  // Al repetir, la hoja baja primero y el estado se reinicia al terminar de salir.
  const [leaving, setLeaving] = useState(false)
  const total = procedure.stages.length
  const msg = procedure.results.find((r) => score >= r.minScore) ?? procedure.results[procedure.results.length - 1]

  useEffect(() => {
    if (!state.finished) {
      setRing(false)
      setLeaving(false)
      return
    }
    const t = setTimeout(() => setRing(true), 350)
    return () => clearTimeout(t)
  }, [state.finished])

  return (
    <Sheet
      open={state.finished && !leaving}
      labelledBy="resultado-titulo"
      initialFocus={() => heading.current}
      onExited={() => leaving && onRestart()}
      className="wall-soft"
    >
      <div className="mx-auto grid min-h-full max-w-6xl content-center gap-12 px-6 py-14 sm:px-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20 lg:py-20">
        <div>
          <p className="text-sm font-semibold text-brand">Recorrido completado</p>
          <div className="mt-6">
            <ScoreRing score={score} total={total} animate={ring} />
          </div>
          <h2 id="resultado-titulo" ref={heading} tabIndex={-1} className="mt-8 text-4xl font-extrabold tracking-tight text-ink outline-none sm:text-5xl">
            {msg.title}
          </h2>
          <p className="mt-4 max-w-md text-lg text-ink/80">{msg.text}</p>
          <div className="mt-8">
            <Button size="lg" onClick={() => setLeaving(true)}>
              Repetir el recorrido
            </Button>
          </div>
        </div>
        <div className="lg:pt-10">
          <h3 className="mb-3 text-base font-bold text-ink">Tus respuestas</h3>
          <AnswerSummary stages={procedure.stages} answers={state.answers} />
          <p className="mt-8 text-xs text-muted">{procedure.disclaimer}</p>
        </div>
      </div>
    </Sheet>
  )
}
