import type { ReactNode } from 'react'
import { cn } from '@/ui/shared/utils/cn.ts'

const WIDTHS = {
  metres: 'w-[3.1em]',
  points: 'w-[2.3em]',
} as const

type AlignedNumberProps = {
  width: keyof typeof WIDTHS
  children: ReactNode
}

export function AlignedNumber({ width, children }: AlignedNumberProps) {
  return (
    <span className={cn('inline-block text-right tabular-nums', WIDTHS[width])}>
      {children}
    </span>
  )
}
