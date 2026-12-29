import { useRef } from 'react'
import { Button } from '../../components/ui/Button'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap'
import { HandShape } from '../handwashing/illustration/Hand'
import { useJourney } from '../journey/JourneyContext'

/**
 * Bienvenida a pantalla completa. Al comenzar, el contenido sale escalonado y la
 * capa sube, descubriendo el escenario que ya está detrás (misma ilustración).
 */
export function WelcomeScreen({ onExited }: { onExited: () => void }) {
  const { procedure, dispatch } = useJourney()
  const root = useRef<HTMLDivElement>(null)

  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedMotion()) return
      // Entrada única y orquestada (primer contacto: aquí sí cabe un momento de "deleite").
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('[data-in]', { y: 18, opacity: 0, duration: 0.6, stagger: 0.07 })
        .from('[data-hands] > *', { y: 40, opacity: 0, duration: 0.9, stagger: 0.12 }, 0.15)
    },
    { scope: root },
  )

  const start = contextSafe(() => {
    dispatch({ type: 'start' })
    if (prefersReducedMotion()) {
      gsap.to(root.current, { opacity: 0, duration: 0.2, onComplete: onExited })
      return
    }
    gsap
      .timeline({ onComplete: onExited })
      .to('[data-in], [data-hands] > *', { y: -14, opacity: 0, duration: 0.22, ease: 'power2.out', stagger: 0.03 })
      .to(root.current, { yPercent: -100, duration: 0.55, ease: 'power3.inOut' }, 0.18)
  })

  return (
    <div ref={root} className="wall fixed inset-0 z-50 overflow-y-auto" role="region" aria-labelledby="bienvenida-titulo">
      <div className="mx-auto grid min-h-full max-w-7xl items-center gap-10 px-6 py-12 sm:px-10 lg:grid-cols-[1.05fr_1fr] lg:gap-6">
        <div className="max-w-xl">
          <p data-in className="text-sm font-semibold text-brand">
            {procedure.eyebrow}
          </p>
          <h1 id="bienvenida-titulo" data-in className="mt-4 text-6xl leading-[0.92] font-extrabold tracking-[-0.03em] text-ink sm:text-7xl xl:text-8xl">
            {procedure.title}
          </h1>
          <p data-in className="mt-6 max-w-md text-lg leading-relaxed text-pretty text-ink/75 sm:text-xl">
            {procedure.lead}
          </p>

          <ol data-in className="mt-9 grid max-w-md grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4 sm:gap-x-4">
            {procedure.stages.map((s, i) => (
              <li key={s.id} className="border-t-2 border-brand/25 pt-2">
                <span className="block text-sm font-bold text-brand tabular-nums">{i + 1}</span>
                <span className="text-sm font-medium text-ink">{s.shortTitle}</span>
              </li>
            ))}
          </ol>

          <div data-in className="mt-10">
            <Button size="lg" onClick={start} className="shadow-lg shadow-brand/25">
              Comenzar el recorrido
            </Button>
          </div>
          <p data-in className="mt-10 max-w-sm text-xs text-muted">
            {procedure.disclaimer}
          </p>
        </div>

        {/* El mismo modelo de manos de toda la experiencia. */}
        <div className="pointer-events-none relative hidden h-[min(78svh,680px)] lg:block" aria-hidden="true">
          <svg viewBox="-150 -260 300 330" className="size-full" data-hands>
            <g>
              <circle cx="0" cy="-120" r="128" fill="#FFFFFF" opacity="0.7" />
            </g>
            <defs>
              <linearGradient id="sleeve-fade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#FFFFFF" />
                <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
              <mask id="arm-fade" maskContentUnits="userSpaceOnUse">
                <rect x="-150" y="-260" width="300" height="290" fill="#FFFFFF" />
                <rect x="-150" y="30" width="300" height="40" fill="url(#sleeve-fade)" />
              </mask>
            </defs>
            <g mask="url(#arm-fade)">
              {[-1, 1].map((side) => (
                <g key={side} transform={`translate(${58 * side} 30) rotate(${10 * side}) scale(${-side} 1)`}>
                  <HandShape variant="palm" />
                  <rect x={-40} y={0} width={80} height={90} rx={6} fill="#2F6DB5" />
                  <rect x={-40} y={0} width={80} height={12} rx={4} fill="#245A98" />
                </g>
              ))}
            </g>
            <g fill="#8ACDF2" stroke="#FFFFFF" strokeWidth="2">
              <path d="M0 -236c0-10 8-18 8-18s8 8 8 18a8 8 0 0 1-16 0z" transform="translate(-8 0)" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  )
}
