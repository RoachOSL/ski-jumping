import type { ComponentProps } from 'react'

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'default' | 'primary' | 'overlay'
}

export const HOVER_GLOW =
  'transition duration-150 motion-reduce:transition-none hover:glow active:brightness-90'

const VARIANTS = {
  default: `border-0 bg-panel px-4.5 py-2.5 font-bold text-foreground backdrop-blur-[9px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring ${HOVER_GLOW}`,
  primary: `border-0 bg-primary px-4.5 py-2.5 font-extrabold text-primary-foreground focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-primary-foreground ${HOVER_GLOW}`,
  overlay:
    'absolute inset-0 w-full border-0 bg-overlay px-4.5 py-2.5 text-3xl font-bold text-primary-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring',
}

export function Button({
  variant = 'default',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`cursor-pointer [font-family:inherit] ${VARIANTS[variant]} ${className}`}
    />
  )
}
