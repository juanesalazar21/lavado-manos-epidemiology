/** Anillo de puntuación. El trazo se completa con una transición CSS al aparecer. */
export function ScoreRing({ score, total, animate }: { score: number; total: number; animate: boolean }) {
  const R = 52
  const C = 2 * Math.PI * R
  const offset = animate ? C * (1 - score / total) : C
  return (
    <div className="relative size-36 shrink-0 sm:size-44">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={R} fill="none" stroke="var(--color-line)" strokeWidth="9" />
        <circle
          cx="60"
          cy="60"
          r={R}
          fill="none"
          stroke="var(--color-brand)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={offset}
          className="score-ring"
        />
      </svg>
      <p className="absolute inset-0 grid place-items-center text-5xl font-extrabold tracking-tight text-ink tabular-nums sm:text-6xl">
        <span>
          {score}
          <span className="text-2xl text-muted sm:text-3xl">/{total}</span>
        </span>
      </p>
      <span className="sr-only">
        {score} de {total} respuestas correctas
      </span>
    </div>
  )
}
