import { useState } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { HandStage } from '../handwashing/illustration/HandStage'
import { ZoneMap } from '../handwashing/illustration/ZoneMap'
import type { ZoneId } from '../handwashing/types'
import { useJourney } from '../journey/JourneyContext'

/**
 * Escenario a pantalla completa: la ilustración persistente sobre la pared de
 * azulejos, el control de pausa y el mapa de zonas (solo en etapas con zonas).
 */
export function StageBackdrop() {
  const { procedure, active } = useJourney()
  const [paused, setPaused] = useState(false)
  const reduced = usePrefersReducedMotion()

  const stage = procedure.stages[active.stageIndex]
  const beat = active.kind === 'beat' ? stage?.beats[active.beatIndex] : undefined
  const hasZones = !!stage?.beats.some((b) => b.zones?.length)
  const upTo = active.kind === 'chapter' ? -1 : Math.min(active.beatIndex, (stage?.beats.length ?? 0) - 1)
  const covered: ZoneId[] = stage ? stage.beats.slice(0, upTo + 1).flatMap((b) => b.zones ?? []) : []
  const label = beat?.title ?? stage?.title ?? procedure.title

  return (
    <div className="wall fixed inset-0 z-0">
      {/* La ilustración deja libre la zona de la tarjeta: abajo en móvil, a la izquierda en escritorio. */}
      <div className="absolute inset-x-0 top-16 bottom-[42svh] sm:top-20 sm:bottom-[30svh] lg:bottom-0 lg:left-[30rem] lg:top-20">
        <HandStage scene={active.scene} paused={paused} label={`Ilustración del procedimiento: ${label}`} />
      </div>

      {!reduced && active.kind !== 'welcome' && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="press fixed top-[4.75rem] right-3 z-30 rounded-full bg-white/85 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm ring-1 ring-line backdrop-blur-sm transition-[background-color,transform] duration-150 ease-out hover-fine:bg-white sm:top-24 sm:right-6"
        >
          {paused ? 'Reanudar animación' : 'Pausar animación'}
        </button>
      )}

      {hasZones && active.kind !== 'chapter' && (
        // Móvil: chip compacto bajo la línea de tiempo (deja libre el botón de pausa). Escritorio: panel junto a la tarjeta.
        <div className="fixed top-[4.5rem] left-3 z-30 max-w-[calc(100%-11rem)] rounded-2xl bg-white/85 px-3 py-2 ring-1 ring-line/70 backdrop-blur-md sm:top-24 sm:left-6 sm:max-w-[24rem] sm:px-4 sm:py-3 lg:top-28 lg:left-10 lg:w-[28rem] lg:max-w-none lg:px-5 lg:py-4">
          <ZoneMap covered={covered} current={beat?.zones ?? []} labels={procedure.zoneLabels} />
        </div>
      )}
    </div>
  )
}
