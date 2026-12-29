import { useEffect } from 'react'

/** Bloquea el scroll del documento mientras `locked` sea true (capas modales). */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return
    const el = document.documentElement
    const prev = el.style.overflow
    el.style.overflow = 'hidden'
    return () => {
      el.style.overflow = prev
    }
  }, [locked])
}
