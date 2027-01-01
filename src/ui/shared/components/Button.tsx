import type { ComponentProps } from 'react'
import { cn } from '../utils/cn.ts'

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'overlay'
}

export const HOVER_GLOW =
  'transition duration-150 motion-reduce:transition-none hover:glow active:brightness-90'

const FRAMED =
  'border-0 px-5 py-2.5 font-extrabold outline-2 outline-solid -outline-offset-6 focus-visible:ring-4 focus-visible:ring-ring'

export const PRIMARY_LOOK = `${FRAMED} bg-primary text-primary-foreground outline-primary-foreground`

const VARIANTS = {
  primary: `${PRIMARY_LOOK} ${HOVER_GLOW}`,
  secondary: `${FRAMED} bg-background text-primary outline-primary ${HOVER_GLOW}`,
  overlay:
    'absolute inset-0 w-full border-0 bg-overlay px-4.5 py-2.5 text-3xl font-bold text-primary-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring',
}

export function Button({
  variant = 'primary',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={cn(
        'cursor-pointer [font-family:inherit]',
        VARIANTS[variant],
        className,
      )}
    />
  )
}
