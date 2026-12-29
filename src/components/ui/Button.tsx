import { forwardRef, type ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'dark' | 'quiet'
type Size = 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-white shadow-sm hover-fine:bg-brand-strong disabled:bg-line disabled:text-muted disabled:shadow-none',
  dark: 'bg-ink text-white shadow-sm hover-fine:bg-brand-strong',
  quiet: 'bg-white/80 text-ink ring-1 ring-line hover-fine:bg-white',
}
const SIZES: Record<Size, string> = {
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-base sm:text-lg',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

/** Botón base. La única animación es el "press" (feedback inmediato, 120 ms). */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', className = '', type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`press inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background-color,color,box-shadow,transform] duration-150 ease-out disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    />
  )
})
