import type { Stage } from '../handwashing/types'
import type { Answer } from '../journey/journeyReducer'

/** Detalle por etapa: acierto o error y, si falló, la respuesta correcta. */
export function AnswerSummary({ stages, answers }: { stages: Stage[]; answers: Record<string, Answer> }) {
  return (
    <ol className="divide-y divide-line border-y border-line">
      {stages.map((s, i) => {
        const a = answers[s.question.id]
        const correct = s.question.options.find((o) => o.id === s.question.correctOptionId)
        return (
          <li key={s.id} className="flex gap-4 py-4">
            <span
              aria-hidden="true"
              className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${a?.correct ? 'bg-ok' : 'bg-bad'}`}
            >
              {a?.correct ? '✓' : '✕'}
            </span>
            <div>
              <p className="font-semibold text-ink">
                {i + 1}. {s.title}
                <span className="sr-only">{a?.correct ? ': correcta' : ': incorrecta'}</span>
              </p>
              <p className="mt-0.5 text-sm text-muted">{s.question.prompt}</p>
              {!a?.correct && <p className="mt-1 text-sm font-medium text-ink">Respuesta correcta: {correct?.text}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
