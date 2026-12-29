import { useEffect, useRef, useState, type ReactNode } from 'react'

interface SheetProps {
  open: boolean
  /** Id del título que nombra el diálogo. */
  labelledBy: string
  children: ReactNode
  /** Deja ver una franja de la animación por encima de la hoja. */
  peek?: boolean
  /** Elemento que recibe el foco al abrir. */
  initialFocus?: () => HTMLElement | null | undefined
  onExited?: () => void
  /** Tecla Escape (si se omite, la hoja no se puede descartar). */
  onEscape?: () => void
  className?: string
}

/**
 * Hoja que sube desde abajo y cubre la pantalla (diálogo modal).
 * Sale por donde entró. Con movimiento reducido solo cambia la opacidad (ver index.css).
 */
export function Sheet({ open, labelledBy, children, peek = false, initialFocus, onExited, onEscape, className = '' }: SheetProps) {
  const [mounted, setMounted] = useState(open)
  const [shown, setShown] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const exited = useRef(onExited)
  exited.current = onExited

  useEffect(() => {
    if (open) {
      setMounted(true)
      // Doble rAF: el estado cerrado se pinta antes de transicionar al abierto.
      let r2 = 0
      const r1 = requestAnimationFrame(() => {
        r2 = requestAnimationFrame(() => setShown(true))
      })
      return () => {
        cancelAnimationFrame(r1)
        cancelAnimationFrame(r2)
      }
    }
    setShown(false)
  }, [open])

  useEffect(() => {
    if (shown) (initialFocus?.() ?? panel.current)?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown])

  if (!mounted) return null

  return (
    <div className="fixed inset-0 z-40" data-open={shown || undefined}>
      <div aria-hidden="true" className="sheet-scrim absolute inset-0 bg-ink/35" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && onEscape) {
            e.stopPropagation()
            onEscape()
          }
        }}
        className={`sheet-panel absolute inset-x-0 bottom-0 overflow-y-auto overscroll-contain bg-paper shadow-[0_-12px_40px_rgb(11_37_69/0.18)] outline-none ${
          peek ? 'top-[max(4.5rem,9svh)] rounded-t-[28px]' : 'top-0'
        } ${className}`}
        onTransitionEnd={(e) => {
          if (e.target === panel.current && !open) {
            setMounted(false)
            exited.current?.()
          }
        }}
      >
        {children}
      </div>
    </div>
  )
}
