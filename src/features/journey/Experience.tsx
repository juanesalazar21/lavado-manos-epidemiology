import { useEffect, useMemo, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { useScrollLock } from '../../hooks/useScrollLock'
import { ScrollTrigger } from '../../lib/gsap'
import { QuestionPanel } from '../evaluation/QuestionPanel'
import { ResultsScreen } from '../results/ResultsScreen'
import { StageBackdrop } from '../stage/StageBackdrop'
import { TimelineBar } from '../stage/TimelineBar'
import { WelcomeScreen } from '../welcome/WelcomeScreen'
import { useJourney, WELCOME_STEP } from './JourneyContext'
import { StepCard } from './StepCard'
import { StepTrack } from './StepTrack'
import { buildSteps, scrollToStep } from './steps'

/**
 * Una sola columna por capas:
 *  0  escenario a pantalla completa (ilustración persistente)
 *  10 pista de scroll invisible que decide el paso activo
 *  30 línea de tiempo y tarjeta del paso, superpuestas y discretas
 *  40 pregunta (la tarjeta se despliega hasta cubrir la pantalla)
 *  50 bienvenida y resultado (pantalla completa)
 */
export function Experience() {
  const { procedure, state, dispatch, setActive } = useJourney()
  const reduced = usePrefersReducedMotion()
  const [welcome, setWelcome] = useState(true)
  const steps = useMemo(() => buildSteps(procedure, state.unlockedStage), [procedure, state.unlockedStage])
  const overlay = welcome || state.questionOpen !== null || state.finished
  useScrollLock(overlay)

  // Al desbloquear una etapa, el recorrido baja hasta su presentación.
  const prev = useRef(state.unlockedStage)
  useEffect(() => {
    if (prev.current >= 0 && state.unlockedStage > prev.current) {
      const target = `paso-${state.unlockedStage}-etapa`
      requestAnimationFrame(() => {
        ScrollTrigger.refresh()
        scrollToStep(target, reduced)
      })
    }
    prev.current = state.unlockedStage
  }, [state.unlockedStage, reduced])

  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])

  const restart = () => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    setActive({ ...WELCOME_STEP, kind: 'chapter', stageIndex: 0 })
    dispatch({ type: 'restart' })
  }

  return (
    <>
      <div inert={overlay}>
        <StageBackdrop />
        {!welcome && (
          <>
            <TimelineBar />
            <StepCard steps={steps} />
          </>
        )}
        <main id="contenido">
          <h1 className="sr-only">{procedure.title}</h1>
          {state.unlockedStage >= 0 && <StepTrack steps={steps} />}
        </main>
      </div>

      <QuestionPanel />
      <ResultsScreen onRestart={restart} />
      {welcome && <WelcomeScreen onExited={() => setWelcome(false)} />}
    </>
  )
}
