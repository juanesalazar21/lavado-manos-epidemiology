import { useEffect, useRef, type RefObject } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '../../../lib/gsap'
import type { SceneId } from '../types'
import { applyPose, LOOPS, SCENES } from './scenes'

/**
 * Lleva la ilustración a la escena indicada: transición a la pose y, después,
 * el movimiento repetitivo de la acción. Con prefers-reduced-motion la pose se
 * aplica al instante y no hay movimiento continuo.
 */
export function useSceneDirector(scope: RefObject<SVGSVGElement | null>, scene: SceneId, paused: boolean) {
  const loop = useRef<gsap.core.Timeline | null>(null)
  const poseTl = useRef<gsap.core.Timeline | null>(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  useGSAP(
    () => {
      const q = gsap.utils.selector(scope)
      const reduce = prefersReducedMotion()
      loop.current?.kill()
      loop.current = null
      poseTl.current?.kill()
      // Estado inicial del chorro (también tras el doble montaje de StrictMode).
      const stream = q('.water-stream')
      if (Number(gsap.getProperty(stream[0], 'opacity')) === 0) {
        gsap.set(stream, { scaleY: 0, svgOrigin: '300 124', opacity: 1 })
      }

      const tl = gsap.timeline({ defaults: { duration: 0.9, ease: 'power2.inOut', overwrite: 'auto' } })
      applyPose(tl, q, SCENES[scene])
      poseTl.current = tl

      if (reduce) {
        tl.progress(1)
        // Estados que en movimiento se muestran por el loop, aquí se fijan estáticos.
        if (scene === 'soap') gsap.set(q('.R-soap'), { opacity: 1, scale: 1 })
        return
      }
      const makeLoop = LOOPS[scene]
      if (makeLoop) {
        tl.call(() => {
          loop.current = makeLoop(q)
          if (pausedRef.current) loop.current.pause()
        }, undefined, 0.75)
      }
    },
    { scope, dependencies: [scene] },
  )

  useEffect(() => {
    loop.current?.paused(paused)
  }, [paused])

  useEffect(
    () => () => {
      loop.current?.kill()
      poseTl.current?.kill()
    },
    [],
  )
}
