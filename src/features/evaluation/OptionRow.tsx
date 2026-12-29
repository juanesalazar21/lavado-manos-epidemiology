const LETTERS = 'ABCDEFGH'

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'dimmed'

const TONE: Record<OptionState, string> = {
  idle: 'border-line bg-white hover-fine:border-brand/50',
  selected: 'border-brand bg-brand-soft',
  correct: 'border-ok bg-ok-soft',
  wrong: 'border-bad bg-bad-soft',
  dimmed: 'border-line bg-white opacity-55',
}
const BADGE: Record<OptionState, string> = {
  idle: 'bg-mist text-ink',
  selected: 'bg-brand text-white',
  correct: 'bg-ok text-white',
  wrong: 'bg-bad text-white',
  dimmed: 'bg-mist text-ink',
}

interface Props {
  name: string
  index: number
  value: string
  text: string
  state: OptionState
  checked: boolean
  onSelect: () => void
}

/** Una opción de respuesta: radio nativo (teclado y lector de pantalla) con estilo propio. */
export function OptionRow({ name, index, value, text, state, checked, onSelect }: Props) {
  const locked = state === 'correct' || state === 'wrong' || state === 'dimmed'
  return (
    <label
      style={{ '--i': index } as React.CSSProperties}
      className={`option-in flex items-center gap-4 rounded-2xl border-2 px-4 py-3.5 transition-[background-color,border-color,opacity] duration-200 ease-out has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand sm:px-5 sm:py-4 ${TONE[state]} ${locked ? 'cursor-default' : 'cursor-pointer'}`}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onSelect} className="sr-only" />
      <span
        aria-hidden="true"
        className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold transition-colors duration-200 ${BADGE[state]}`}
      >
        {state === 'correct' ? '✓' : state === 'wrong' ? '✕' : LETTERS[index]}
      </span>
      <span className="text-base text-ink sm:text-lg">{text}</span>
      {state === 'correct' && <span className="sr-only"> (respuesta correcta)</span>}
      {state === 'wrong' && <span className="sr-only"> (tu respuesta)</span>}
    </label>
  )
}
