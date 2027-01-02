import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '../utils/cn.ts'

const SURFACES = {
  plain: 'bg-background',
  highlight: 'bg-highlight',
  value: 'bg-value',
  title: 'bg-title',
}

type PanelProps = ComponentPropsWithoutRef<'section'> & {
  as?: 'section' | 'details' | 'div' | 'li'
  surface?: keyof typeof SURFACES
}

export function Panel({
  as: Element = 'section',
  surface = 'plain',
  className,
  ...props
}: PanelProps) {
  return (
    <Element
      {...props}
      className={cn('outlined overflow-clip', SURFACES[surface], className)}
    />
  )
}
