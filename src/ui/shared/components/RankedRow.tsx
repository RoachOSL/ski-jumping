import type { ReactNode } from 'react'
import { cn } from '../utils/cn.ts'

type RankedRowProps = {
  rank: number
  columns: string
  isEmpty?: boolean
  children: ReactNode
}

export function RankedRow({
  rank,
  columns,
  isEmpty = false,
  children,
}: RankedRowProps) {
  return (
    <li
      aria-hidden={isEmpty}
      className={cn(
        'grid min-h-12 items-center border-t border-border first:bg-highlight first:font-bold',
        isEmpty && 'text-muted-foreground',
        columns,
      )}
    >
      <span
        className={cn(
          'grid place-items-center self-stretch font-bold',
          rank === 1 && 'bg-primary text-primary-foreground',
        )}
      >
        {rank}
      </span>
      {children}
    </li>
  )
}
