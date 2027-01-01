import type { ComponentProps } from 'react'
import { cn } from '../utils/cn.ts'

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'joined' | 'overlay'
}

const FRAMED = 'outlined px-5 py-2.5 font-bold'

const LIGHT =
  'bg-background text-action not-aria-pressed:hover:bg-action-hover not-aria-pressed:hover:text-action-hover-foreground aria-pressed:bg-selected aria-pressed:font-extrabold aria-pressed:text-selected-foreground forced-colors:aria-pressed:underline'

const VARIANTS = {
  primary: cn(
    FRAMED,
    'bg-primary text-primary-foreground hover:bg-primary-hover',
  ),
  secondary: cn(FRAMED, LIGHT),
  joined: cn(
    'group/tooltip relative font-bold not-first:border-l not-first:border-outline first:rounded-l-[2px] last:rounded-r-[2px]',
    LIGHT,
  ),
  overlay:
    'absolute inset-0 w-full bg-overlay px-4.5 py-2.5 text-3xl font-bold text-primary-foreground',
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
        'cursor-pointer transition-colors duration-150 motion-reduce:transition-none',
        VARIANTS[variant],
        className,
      )}
    />
  )
}
