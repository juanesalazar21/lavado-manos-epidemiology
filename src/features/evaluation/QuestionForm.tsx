import { useId, useState } from 'react'
import { Button } from '../../components/ui/Button'
import type { Question } from '../handwashing/types'
import type { Answer } from '../journey/journeyReducer'
import { AnswerFeedback } from './AnswerFeedback'
import { OptionRow, type OptionState } from './OptionRow'

interface Props {
  question: Question
  answer?: Answer
  onAnswer: (optionId: string, correct: boolean) => void
  /** Se muestra tras responder (Continuar / Ver resultado). */
  footer?: React.ReactNode
}

/** Seleccionar → confirmar → retroalimentación. Una vez confirmada, la respuesta queda fija. */
export function QuestionForm({ question, answer, onAnswer, footer }: Props) {
  const [selected, setSelected] = useState<string | null>(answer?.optionId ?? null)
  const name = useId()
  const locked = !!answer

  const stateOf = (id: string): OptionState => {
    if (!locked) return selected === id ? 'selected' : 'idle'
    if (id === question.correctOptionId) return 'correct'
    if (id === answer.optionId) return 'wrong'
    return 'dimmed'
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (selected && !locked) onAnswer(selected, selected === question.correctOptionId)
      }}
    >
      <fieldset disabled={locked}>
        <legend className="sr-only">{question.prompt}</legend>
        <div className="grid gap-3">
          {question.options.map((opt, i) => (
            <OptionRow
              key={opt.id}
              name={name}
              index={i}
              value={opt.id}
              text={opt.text}
              state={stateOf(opt.id)}
              checked={selected === opt.id}
              onSelect={() => setSelected(opt.id)}
            />
          ))}
        </div>
      </fieldset>

      {!locked && (
        <div className="mt-6">
          <Button type="submit" size="lg" disabled={!selected}>
            Confirmar respuesta
          </Button>
        </div>
      )}

      <AnswerFeedback answer={answer} explanation={question.explanation} />
      {locked && footer && <div className="mt-6">{footer}</div>}
    </form>
  )
}
