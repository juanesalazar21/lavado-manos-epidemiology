import { useRef } from 'react'
import type { SceneId } from '../types'
import { HandRig } from './Hand'
import { SCENES } from './scenes'
import { useSceneDirector } from './useSceneDirector'

const CHROME = { base: '#B9C8DA', light: '#EAF0F7', dark: '#8798AF' }

function Sparkle({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="sparkle" d="M0 -14 C2 -4 4 -2 14 0 C4 2 2 4 0 14 C-2 4 -4 2 -14 0 C-4 -2 -2 -4 0 -14Z" fill="#4AA8E0" opacity={0} />
    </g>
  )
}

/**
 * Ilustración central persistente: lavamanos, grifo, dispensador, toalla y el
 * mismo par de manos durante todo el recorrido. El estado lo define `scene`.
 */
export function HandStage({ scene, paused, label }: { scene: SceneId; paused: boolean; label: string }) {
  const svg = useRef<SVGSVGElement>(null)
  useSceneDirector(svg, scene, paused)
  const idle = SCENES.idle

  return (
    <svg
      ref={svg}
      viewBox="0 0 600 640"
      className={`h-full w-full ${paused ? 'is-paused' : ''}`}
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <pattern id="tiles" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M48 0H0V48" fill="none" stroke="#D9E6F3" strokeWidth="1.5" />
        </pattern>
        <linearGradient id="water" x1="0" x2="1">
          <stop offset="0" stopColor="#8FD0F4" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#CDEBFB" stopOpacity="0.9" />
          <stop offset="1" stopColor="#7CC3EE" stopOpacity="0.55" />
        </linearGradient>
        <clipPath id="frame">
          <rect x="0" y="0" width="600" height="640" />
        </clipPath>
        <radialGradient id="halo" cx="0.5" cy="0.55" r="0.5">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g clipPath="url(#frame)">
      <ellipse cx="300" cy="420" rx="260" ry="220" fill="url(#halo)" />

      {/* Dispensador de jabón */}
      <g className="dispenser">
        <rect x="448" y="128" width="86" height="150" rx="18" fill="#FFFFFF" stroke="#C8DBEE" strokeWidth="3" />
        <rect x="466" y="158" width="50" height="78" rx="10" fill="#E3F2FC" />
        <rect x="466" y="196" width="50" height="40" rx="10" fill="#8ACDF2" />
        <g className="pump-head">
          <rect x="474" y="276" width="34" height="14" rx="5" fill={CHROME.base} />
          <rect x="470" y="288" width="12" height="16" rx="4" fill={CHROME.dark} />
        </g>
        <circle className="soap-drop" cx="476" cy="312" r="6" fill="#8ACDF2" opacity={0} />
      </g>

      {/* Grifo de pared */}
      <g className="faucet">
        <circle cx="452" cy="84" r="22" fill={CHROME.base} />
        <circle cx="452" cy="84" r="12" fill={CHROME.light} />
        <rect className="handle" x="446" y="34" width="12" height="44" rx="6" fill={CHROME.dark} />
        <rect x="290" y="74" width="166" height="20" rx="10" fill={CHROME.base} />
        <rect x="290" y="78" width="160" height="5" rx="2.5" fill={CHROME.light} opacity="0.8" />
        <rect x="288" y="80" width="24" height="42" rx="8" fill={CHROME.base} />
        <rect x="284" y="114" width="32" height="12" rx="5" fill={CHROME.dark} />
      </g>

      {/* Chorro de agua */}
      <g className="water-stream" opacity={0}>
        <rect x="291" y="124" width="18" height="452" rx="9" fill="url(#water)" />
        <path className="flow" d="M297 130V570" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="16 26" strokeLinecap="round" />
        <path className="flow flow-slow" d="M303 140V570" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="10 34" strokeLinecap="round" opacity="0.7" />
      </g>

      {/* Lavamanos (parte posterior) */}
      <ellipse cx="300" cy="582" rx="262" ry="26" fill="#D4E2F1" />
      <ellipse cx="300" cy="584" rx="236" ry="17" fill="#BFD3E8" />
      <ellipse className="water-splash" cx="300" cy="584" rx="40" ry="7" fill="#CDEBFB" opacity={0} />

      <HandRig side="L" x={idle.L.x} y={idle.L.y} rotation={idle.L.r} />
      <HandRig side="R" x={idle.R.x} y={idle.R.y} rotation={idle.R.r} />

      {/* Lavamanos (frente) */}
      <path d="M36 590 H564 Q560 640 500 640 H100 Q40 640 36 590Z" fill="#FFFFFF" />
      <path d="M36 590 H564" stroke="#C8DBEE" strokeWidth="3" strokeLinecap="round" />

      {/* Toalla desechable */}
      <g className="towel" transform="translate(640 190)" opacity={0}>
        <g className="towel-loop">
          <rect x="0" y="0" width="150" height="126" rx="10" fill="#FFFFFF" stroke="#C8DBEE" strokeWidth="3" />
          <path d="M50 4V122M100 4V122" stroke="#E2ECF6" strokeWidth="2" />
          <rect x="0" y="104" width="150" height="10" fill="#DCEBF8" />
          <g fill="#D3E3F2">
            {[20, 42, 64, 86].map((y) =>
              [25, 75, 125].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" />),
            )}
          </g>
        </g>
      </g>

      {/* Cierre: manos limpias */}
      <g className="done-badge" opacity={0}>
        <circle cx="300" cy="250" r="36" fill="#177A55" />
        <path d="M284 251l11 11 22-24" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Sparkle x={150} y={330} />
      <Sparkle x={452} y={318} s={1.2} />
      <Sparkle x={210} y={250} s={0.7} />
      <Sparkle x={396} y={232} s={0.8} />
      </g>
    </svg>
  )
}
