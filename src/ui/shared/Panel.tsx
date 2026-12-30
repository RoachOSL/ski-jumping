import type { ComponentPropsWithoutRef } from 'react'

type PanelProps = ComponentPropsWithoutRef<'section'> & {
  as?: 'section' | 'details'
}

export function Panel({
  as: Element = 'section',
  className = '',
  ...props
}: PanelProps) {
  return (
    <Element
      {...props}
      className={`bg-panel backdrop-blur-[9px] ${className}`}
    />
  )
}
