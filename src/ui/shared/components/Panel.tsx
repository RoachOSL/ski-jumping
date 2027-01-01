import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '../utils/cn.ts'

type PanelProps = ComponentPropsWithoutRef<'section'> & {
  as?: 'section' | 'details'
}

export function Panel({
  as: Element = 'section',
  className,
  ...props
}: PanelProps) {
  return (
    <Element
      {...props}
      className={cn('bg-panel backdrop-blur-[9px]', className)}
    />
  )
}
