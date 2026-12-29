import type { Answer } from '../journey/journeyReducer'

/** Retroalimentación inmediata; se anuncia a lectores de pantalla (role=status). */
export function AnswerFeedback({ answer, explanation }: { answer?: Answer; explanation: string }) {
  return (
    <div role="status" aria-live="polite">
      {answer && (
        <div className={`feedback-in mt-6 border-l-4 py-1 pl-4 ${answer.correct ? 'border-ok' : 'border-bad'}`}>
          <p className={`text-lg font-bold ${answer.correct ? 'text-ok' : 'text-bad'}`}>
            {answer.correct ? 'Correcto' : 'Respuesta incorrecta'}
          </p>
          <p className="mt-1 text-base text-ink/85 sm:text-lg">{explanation}</p>
        </div>
      )}
    </div>
  )
}
