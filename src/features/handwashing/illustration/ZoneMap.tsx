import type { ZoneId } from '../types'
import { FINGERS, HandShape } from './Hand'

const ACCENT = '#1D5FBF'

/** Marcas de cada zona sobre el mismo modelo de mano (coordenadas locales). */
function PalmMarks({ zones, current }: { zones: Set<ZoneId>; current: Set<ZoneId> }) {
  const style = (z: ZoneId) => ({
    opacity: zones.has(z) ? 1 : 0,
    fill: current.has(z) ? ACCENT : '#4AA8E0',
    transition: 'opacity .4s ease, fill .4s ease',
  })
  return (
    <g>
      <ellipse cx={-2} cy={-76} rx={28} ry={34} style={{ ...style('palmas'), fillOpacity: 0.55 }} />
      {[-21, -1, 19].map((x) => (
        <rect key={x} x={x - 4} y={-150} width={8} height={36} rx={4} style={style('entre-dedos')} />
      ))}
      <rect x={34} y={-108} width={22} height={70} rx={11} transform="rotate(28 42 -38)" style={{ ...style('pulgares'), fillOpacity: 0.7 }} />
      {FINGERS.map((f, i) => (
        <circle key={i} cx={f.x + 9.5} cy={f.y + 11} r={8} style={style('puntas')} />
      ))}
    </g>
  )
}

export function ZoneMap({ covered, current, labels }: { covered: ZoneId[]; current: ZoneId[]; labels: Record<ZoneId, string> }) {
  const zones = new Set(covered)
  const cur = new Set(current)
  const all = Object.keys(labels) as ZoneId[]
  return (
    <div className="flex items-center gap-2 sm:gap-4">
      <div className="flex shrink-0 gap-1" aria-hidden="true">
        <svg viewBox="-70 -235 150 250" className="h-11 w-8 sm:h-16 sm:w-12 lg:h-20 lg:w-16">
          <HandShape variant="palm" />
          <PalmMarks zones={zones} current={cur} />
        </svg>
        <svg viewBox="-80 -235 150 250" className="h-11 w-8 sm:h-16 sm:w-12 lg:h-20 lg:w-16">
          <g transform="scale(-1 1)">
            <HandShape variant="back" />
          </g>
          <ellipse
            cx={2}
            cy={-76}
            rx={30}
            ry={36}
            style={{ opacity: zones.has('dorso') ? 0.6 : 0, fill: cur.has('dorso') ? ACCENT : '#4AA8E0', transition: 'opacity .4s ease' }}
          />
        </svg>
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-ink">
          <span className="max-sm:sr-only">Zonas cubiertas: </span>
          <span aria-hidden="true" className="sm:hidden">Zonas </span>
          {zones.size} de {all.length}
        </p>
        {/* Móvil: barra de 5 segmentos; desde sm, la lista con nombres. */}
        <div aria-hidden="true" className="mt-1.5 flex gap-1 sm:hidden">
          {all.map((z) => (
            <span
              key={z}
              className={`h-1.5 w-5 rounded-full transition-colors duration-300 ${cur.has(z) ? 'bg-brand' : zones.has(z) ? 'bg-sky' : 'bg-line'}`}
            />
          ))}
        </div>
        <ul className="mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5 text-xs text-muted max-sm:sr-only">
          {all.map((z) => (
            <li key={z} className={zones.has(z) ? 'font-semibold text-brand' : ''}>
              <span aria-hidden="true">{zones.has(z) ? '● ' : '○ '}</span>
              {labels[z]}
              <span className="sr-only">{zones.has(z) ? ' (cubierta)' : ' (pendiente)'}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
