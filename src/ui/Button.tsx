import type { ComponentProps } from 'react'

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'default' | 'primary' | 'overlay'
}

const VARIANTS = {
  default:
    'rounded-lg border border-border bg-background px-4.5 py-2.5 text-foreground hover:border-muted-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground',
  primary:
    'rounded-lg border border-primary bg-primary px-4.5 py-2.5 text-primary-foreground',
  overlay:
    'absolute inset-0 w-full border-0 bg-overlay px-4.5 py-2.5 text-[28px] text-foreground',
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
      className={`cursor-pointer [font-family:inherit] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring ${VARIANTS[variant]} ${className}`}
    />
  )
}
