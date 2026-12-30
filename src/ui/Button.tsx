import type { ComponentProps } from 'react'

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'default' | 'primary' | 'overlay'
}

const VARIANTS = {
  default:
    'border-0 bg-panel px-4.5 py-2.5 font-bold text-foreground backdrop-blur-[9px] hover:bg-highlight hover:bg-none',
  primary:
    'border-0 bg-primary px-4.5 py-2.5 font-extrabold text-primary-foreground hover:brightness-90',
  overlay:
    'absolute inset-0 w-full border-0 bg-overlay px-4.5 py-2.5 text-3xl font-bold text-primary-foreground',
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
