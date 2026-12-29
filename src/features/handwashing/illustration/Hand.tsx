/**
 * Modelo único de mano usado en toda la experiencia (escena central y mapa de zonas).
 * Coordenadas locales: la muñeca está en (0,0) y los dedos apuntan hacia -y.
 * El pulgar queda del lado +x (hacia el centro en la mano izquierda de pantalla).
 */

export const SKIN = { fill: '#F3C6A5', back: '#EDBA96', line: '#C4876A', crease: '#D49B7B', shade: '#E9B08E' }

export const FINGERS = [
  { x: -40.5, y: -190, h: 92 }, // meñique
  { x: -20.5, y: -214, h: 116 }, // anular
  { x: -0.5, y: -223, h: 124 }, // medio
  { x: 19.5, y: -208, h: 108 }, // índice
] as const
const FW = 19
const THUMB = { x: 30, y: -112, w: 24, h: 82, rotate: 'rotate(28 42 -38)' }

function Silhouette({ fill, stroke }: { fill: string; stroke?: string }) {
  const s = stroke ? { stroke, strokeWidth: 5, strokeLinejoin: 'round' as const } : {}
  return (
    <g fill={fill} {...s}>
      <rect x={-31} y={-40} width={62} height={52} rx={10} />
      <rect x={THUMB.x} y={THUMB.y} width={THUMB.w} height={THUMB.h} rx={THUMB.w / 2} transform={THUMB.rotate} />
      {FINGERS.map((f, i) => (
        <rect key={i} x={f.x} y={f.y} width={FW} height={f.h} rx={FW / 2} />
      ))}
      <rect x={-43} y={-132} width={86} height={118} rx={30} />
    </g>
  )
}

export function HandShape({ variant = 'palm' }: { variant?: 'palm' | 'back' }) {
  const isBack = variant === 'back'
  return (
    <g>
      <Silhouette fill={SKIN.line} stroke={SKIN.line} />
      <Silhouette fill={isBack ? SKIN.back : SKIN.fill} />
      {isBack ? (
        <g>
          {FINGERS.map((f, i) => (
            <rect key={i} x={f.x + 4} y={f.y + 5} width={11} height={15} rx={5.5} fill="#F9DFCF" stroke="#DCA584" strokeWidth={1.2} />
          ))}
          <rect x={THUMB.x + 6} y={THUMB.y + 5} width={12} height={16} rx={6} transform={THUMB.rotate} fill="#F9DFCF" stroke="#DCA584" strokeWidth={1.2} />
          <g stroke={SKIN.crease} strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.8}>
            {FINGERS.map((f, i) => (
              <path key={i} d={`M ${f.x + 4} ${-128} q 5.5 -5 11 0`} />
            ))}
            <path d="M -18 -40 C -14 -70 -12 -100 -11 -120" opacity={0.45} />
            <path d="M 10 -42 C 10 -72 9 -100 9 -120" opacity={0.45} />
          </g>
        </g>
      ) : (
        <g>
          <ellipse cx={-4} cy={-74} rx={26} ry={32} fill={SKIN.shade} opacity={0.45} />
          <g stroke={SKIN.crease} strokeWidth={2.2} strokeLinecap="round" fill="none">
            <path d="M 27 -36 C 6 -56 4 -94 14 -124" />
            <path d="M -38 -104 C -16 -96 8 -100 30 -114" />
            <path d="M -36 -84 C -18 -80 -2 -84 10 -94" opacity={0.7} />
            {FINGERS.map((f, i) => (
              <path key={i} d={`M ${f.x + 5} ${f.y + f.h * 0.38} h 9`} opacity={0.7} />
            ))}
          </g>
        </g>
      )}
    </g>
  )
}

/** Burbujas de espuma por nivel (1–3), en coordenadas locales de la mano. */
const FOAM: [number, number, number][][] = [
  [[-14, -80, 9], [6, -66, 11], [18, -92, 7], [-22, -56, 7], [0, -100, 6]],
  [[-30, -150, 7], [-10, -172, 8], [10, -180, 7], [28, -160, 8], [-24, -120, 6], [30, -118, 6], [52, -94, 7]],
  [[-36, -40, 8], [-8, -32, 9], [20, -28, 7], [38, -56, 8], [-40, -70, 6], [-2, -140, 9], [62, -120, 6], [44, -8, 6]],
]

export function Foam() {
  return (
    <g>
      {FOAM.map((level, i) => (
        <g key={i} className={`foam foam-${i + 1}`} opacity={0}>
          {level.map(([x, y, r], j) => (
            <g key={j}>
              <circle cx={x} cy={y} r={r} fill="#FFFFFF" stroke="#B5D6F0" strokeWidth={1.4} />
              <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.25} fill="#DDEFFC" />
            </g>
          ))}
        </g>
      ))}
    </g>
  )
}

function Wet() {
  return (
    <g className="wet" opacity={0}>
      <g stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.75}>
        {FINGERS.map((f, i) => (
          <path key={i} d={`M ${f.x + 6} ${f.y + 12} v 18`} />
        ))}
        <path d="M -30 -116 c -4 14 -4 30 0 44" />
      </g>
      <g fill="#7FC2EC" stroke="#FFFFFF" strokeWidth={1}>
        <path d="M -22 -60 c 0 -6 4 -10 4 -10 s 4 4 4 10 a 4 4 0 0 1 -8 0z" />
        <path d="M 16 -140 c 0 -5 3 -8 3 -8 s 3 3 3 8 a 3 3 0 0 1 -6 0z" />
        <path d="M -6 -18 c 0 -5 3 -8 3 -8 s 3 3 3 8 a 3 3 0 0 1 -6 0z" />
      </g>
      <circle className="drip" cx={9} cy={-30} r={3.5} fill="#7FC2EC" opacity={0} />
    </g>
  )
}

/**
 * Mano completa con su "rig" de animación:
 *  .{p}-pose  → posición (x, y) en la escena
 *  .{p}-rot   → rotación de pose alrededor de la muñeca
 *  .{p}-loop  → movimiento repetitivo de la acción (frotar, girar…)
 * La mano derecha de pantalla ('R') es el espejo de la izquierda.
 */
export function HandRig({ side, x, y, rotation }: { side: 'L' | 'R'; x: number; y: number; rotation: number }) {
  return (
    <g className={`${side}-pose hand`} transform={`translate(${x} ${y})`}>
      <g className={`${side}-rot`} transform={`rotate(${rotation})`}>
        <g className={`${side}-loop`}>
          <g transform={side === 'R' ? 'scale(-1 1)' : undefined}>
            <g className={`${side}-front`}>
              <HandShape variant="palm" />
            </g>
            <g className={`${side}-back`} opacity={0}>
              <g transform="scale(-1 1)">
                <HandShape variant="back" />
              </g>
            </g>
            {/* Manga del uniforme */}
            <rect x={-40} y={0} width={80} height={130} rx={6} fill="#2F6DB5" />
            <rect x={-40} y={0} width={80} height={12} rx={4} fill="#245A98" />
            <Wet />
            <ellipse className={`${side}-soap soap-blob`} cx={-2} cy={-78} rx={17} ry={12} fill="#8ACDF2" stroke="#FFFFFF" strokeWidth={2} opacity={0} />
            <Foam />
            <circle className={`${side}-thumb-ring`} cx={66} cy={-82} r={30} fill="none" stroke="#1D5FBF" strokeWidth={3} strokeDasharray="7 7" opacity={0} />
          </g>
        </g>
      </g>
    </g>
  )
}
