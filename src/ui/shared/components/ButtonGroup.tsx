import type { ReactNode } from 'react'
import { cn } from '../utils/cn.ts'

type ButtonGroupProps = {
  label?: string
  className: string
  children: ReactNode
}

export function ButtonGroup({ label, className, children }: ButtonGroupProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('outlined grid auto-cols-fr grid-flow-col', className)}
    >
      {children}
    </div>
  )
}
