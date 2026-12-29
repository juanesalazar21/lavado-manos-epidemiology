import { gsap } from '../../../lib/gsap'
import type { SceneId } from '../types'

/**
 * Cada escena es un "estado" de la ilustración (pose) más un movimiento
 * repetitivo opcional (loop) que representa la acción.
 * Coordenadas en el viewBox 0 0 600 640 de HandStage.
 */
interface HandPose {
  x: number
  y: number
  r: number
  back?: boolean
}

type TowelState = 'hidden' | 'side' | 'wrap' | 'gone'

export interface Pose {
  L: HandPose
  R: HandPose
  water: boolean
  wet: boolean
  foam: 0 | 1 | 2 | 3
  soap: boolean
  thumbRing: boolean
  towel: TowelState
  done: boolean
}

const base: Pose = {
  L: { x: 205, y: 600, r: -8 },
  R: { x: 395, y: 600, r: 8 },
  water: false,
  wet: false,
  foam: 0,
  soap: false,
  thumbRing: false,
  towel: 'hidden',
  done: false,
}

const scrub = { wet: true, water: false }

export const SCENES: Record<SceneId, Pose> = {
  idle: base,
  'faucet-on': { ...base, L: { x: 200, y: 640, r: -8 }, R: { x: 400, y: 640, r: 8 }, water: true },
  wet: { ...base, L: { x: 266, y: 585, r: -5 }, R: { x: 334, y: 585, r: 5 }, water: true, wet: true },
  soap: { ...base, L: { x: 250, y: 600, r: -6 }, R: { x: 470, y: 560, r: -4 }, wet: true, soap: true },
  palms: { ...base, ...scrub, L: { x: 290, y: 575, r: 0 }, R: { x: 310, y: 575, r: 0 }, foam: 1 },
  interlace: { ...base, ...scrub, L: { x: 290, y: 585, r: 14 }, R: { x: 310, y: 585, r: -14 }, foam: 2 },
  dorsum: { ...base, ...scrub, L: { x: 292, y: 590, r: 2, back: true }, R: { x: 318, y: 570, r: -6, back: true }, foam: 3 },
  thumbs: { ...base, ...scrub, L: { x: 268, y: 590, r: -14 }, R: { x: 332, y: 580, r: 6 }, foam: 3, thumbRing: true },
  tips: { ...base, ...scrub, L: { x: 300, y: 318, r: 172 }, R: { x: 316, y: 600, r: 4 }, foam: 3 },
  rinse: { ...base, L: { x: 272, y: 585, r: -4 }, R: { x: 328, y: 585, r: 4 }, water: true, wet: true },
  'rinse-clean': { ...base, L: { x: 262, y: 595, r: -8 }, R: { x: 338, y: 595, r: 8 }, water: true, wet: true },
  towel: { ...base, L: { x: 260, y: 600, r: -6 }, R: { x: 340, y: 600, r: 6 }, wet: true, towel: 'side' },
  drying: { ...base, L: { x: 282, y: 590, r: -4 }, R: { x: 318, y: 590, r: 4 }, towel: 'wrap' },
  done: { ...base, L: { x: 215, y: 590, r: -10 }, R: { x: 385, y: 590, r: 10 }, done: true },
}

const TOWEL: Record<TowelState, gsap.TweenVars> = {
  hidden: { x: 640, y: 190, rotation: 10, opacity: 0 },
  side: { x: 440, y: 330, rotation: 8, opacity: 1 },
  wrap: { x: 225, y: 395, rotation: -4, opacity: 1 },
  gone: { x: 240, y: 640, rotation: 24, opacity: 0 },
}

type Q = (sel: string) => Element[]

/** Añade a `tl` las transiciones hacia la pose (todas arrancan en t=0). */
export function applyPose(tl: gsap.core.Timeline, q: Q, pose: Pose) {
  for (const side of ['L', 'R'] as const) {
    const h = pose[side]
    tl.to(q(`.${side}-pose`), { x: h.x, y: h.y }, 0)
      .to(q(`.${side}-rot`), { rotation: h.r, svgOrigin: '0 0' }, 0)
      .to(q(`.${side}-loop`), { x: 0, y: 0, rotation: 0, svgOrigin: '0 0', duration: 0.4 }, 0)
      .to(q(`.${side}-back`), { opacity: h.back ? 1 : 0, duration: 0.35 }, 0.2)
      .to(q(`.${side}-front`), { opacity: h.back ? 0 : 1, duration: 0.35 }, 0.2)
  }
  tl.to(q('.water-stream'), { scaleY: pose.water ? 1 : 0, svgOrigin: '300 124', duration: pose.water ? 0.7 : 0.45 }, 0)
    .to(q('.water-splash'), { opacity: pose.water ? 1 : 0, duration: 0.4 }, pose.water ? 0.4 : 0)
    .to(q('.handle'), { rotation: pose.water ? -38 : 0, svgOrigin: '452 74' }, 0)
    .to(q('.wet'), { opacity: pose.wet ? 1 : 0 }, 0)
    .to(q('.soap-blob'), { opacity: 0, scale: 0.4, transformOrigin: '50% 50%', duration: 0.3 }, 0)
    .to(q('.R-thumb-ring'), { opacity: pose.thumbRing ? 1 : 0 }, 0)
    .to(q('.towel'), TOWEL[pose.towel], 0)
    .to(q('.towel-loop'), { x: 0, duration: 0.3 }, 0)
    .to(q('.done-badge'), { opacity: pose.done ? 1 : 0, scale: pose.done ? 1 : 0.6, transformOrigin: '50% 50%', ease: 'back.out(2)' }, pose.done ? 0.4 : 0)
    .to(q('.sparkle'), { opacity: pose.done ? 1 : 0, scale: pose.done ? 1 : 0, transformOrigin: '50% 50%', stagger: 0.06 }, pose.done ? 0.5 : 0)
  for (let i = 1; i <= 3; i++) {
    const on = pose.foam >= i
    tl.to(q(`.foam-${i}`), { opacity: on ? 1 : 0, y: on ? 0 : 24, duration: on ? 0.6 : 0.8 }, on ? 0.2 + i * 0.08 : 0)
  }
  // Al terminar de secar, la toalla sale de escena.
  if (pose.done) tl.to(q('.towel'), TOWEL.gone, 0)
}

/** Movimiento repetitivo de cada escena (no se usa con prefers-reduced-motion). */
export const LOOPS: Partial<Record<SceneId, (q: Q) => gsap.core.Timeline>> = {
  idle: (q) =>
    gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 1.8, ease: 'sine.inOut' } })
      .to(q('.L-loop'), { y: -8 }, 0)
      .to(q('.R-loop'), { y: -8 }, 0.3),
  wet: (q) =>
    gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 0.7, ease: 'sine.inOut' } })
      .to(q('.L-loop'), { y: -10, rotation: -4, svgOrigin: '0 0' }, 0)
      .to(q('.R-loop'), { y: 8, rotation: 4, svgOrigin: '0 0' }, 0),
  soap: (q) =>
    gsap.timeline({ repeat: -1, repeatDelay: 0.9 })
      .to(q('.pump-head'), { y: 9, duration: 0.25, ease: 'power2.in' })
      .to(q('.pump-head'), { y: 0, duration: 0.35, ease: 'power2.out' })
      .fromTo(q('.soap-drop'), { y: 0, opacity: 1, scale: 0.6 }, { y: 34, scale: 1, duration: 0.4, ease: 'power2.in' }, 0.2)
      .set(q('.soap-drop'), { opacity: 0 })
      .to(q('.R-soap'), { opacity: 1, scale: 1, transformOrigin: '50% 50%', duration: 0.35, ease: 'back.out(2)' }),
  palms: (q) =>
    gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 0.42, ease: 'sine.inOut' } })
      .fromTo(q('.L-loop'), { y: 12 }, { y: -12 }, 0)
      .fromTo(q('.R-loop'), { y: -12 }, { y: 12 }, 0),
  interlace: (q) =>
    gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 0.5, ease: 'sine.inOut' } })
      .fromTo(q('.L-loop'), { x: -4, y: 8 }, { x: 4, y: -10 }, 0)
      .fromTo(q('.R-loop'), { x: 4, y: -8 }, { x: -4, y: 10 }, 0),
  dorsum: (q) =>
    gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 0.45, ease: 'sine.inOut' } })
      .fromTo(q('.R-loop'), { y: 14, rotation: -2 }, { y: -16, rotation: 2, svgOrigin: '0 0' }, 0),
  thumbs: (q) =>
    gsap.timeline({ repeat: -1 })
      .to(q('.L-loop'), { rotation: 18, svgOrigin: '0 0', duration: 0.6, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0)
      .to(q('.R-thumb-ring'), { rotation: 180, transformOrigin: '50% 50%', duration: 1.2, ease: 'none' }, 0),
  tips: (q) =>
    gsap.timeline({ repeat: -1, defaults: { ease: 'sine.inOut' } })
      .to(q('.L-loop'), { x: 10, duration: 0.3 })
      .to(q('.L-loop'), { y: 10, duration: 0.3 }, 0.15)
      .to(q('.L-loop'), { x: -10, duration: 0.6 }, 0.3)
      .to(q('.L-loop'), { y: -6, duration: 0.6 }, 0.45)
      .to(q('.L-loop'), { x: 0, y: 0, duration: 0.3 }, 0.9),
  rinse: (q) =>
    gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 0.6, ease: 'sine.inOut' } })
      .to(q('.L-loop'), { rotation: 6, y: -6, svgOrigin: '0 0' }, 0)
      .to(q('.R-loop'), { rotation: -6, y: -6, svgOrigin: '0 0' }, 0.15),
  'rinse-clean': (q) =>
    gsap.timeline({ repeat: -1 })
      .fromTo(q('.drip'), { y: 0, opacity: 1 }, { y: 70, opacity: 0, duration: 0.8, ease: 'power1.in', stagger: 0.25 }),
  towel: (q) =>
    gsap.timeline({ repeat: -1, yoyo: true })
      .to(q('.towel-loop'), { y: -6, duration: 1.2, ease: 'sine.inOut' }),
  drying: (q) =>
    gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 0.38, ease: 'sine.inOut' } })
      .fromTo(q('.towel-loop'), { x: -14 }, { x: 14 }, 0)
      .fromTo(q('.L-loop'), { y: 4 }, { y: -4 }, 0)
      .fromTo(q('.R-loop'), { y: -4 }, { y: 4 }, 0),
  done: (q) =>
    gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 0.9, ease: 'sine.inOut' } })
      .to(q('.sparkle'), { scale: 0.7, opacity: 0.6, stagger: 0.2 }, 0)
      .to(q('.L-loop'), { y: -6 }, 0)
      .to(q('.R-loop'), { y: -6 }, 0.2),
}
