import type { ReactNode } from 'react'

type RankedRowProps = { rank: number; columns: string; children: ReactNode }

export function RankedRow({ rank, columns, children }: RankedRowProps) {
  return (
    <li
      className={`grid min-h-12 items-center border-t border-border first:bg-highlight first:font-bold ${columns}`}
    >
      <span
        className={`grid place-items-center self-stretch font-bold ${
          rank === 1 ? 'bg-primary text-primary-foreground' : ''
        }`}
      >
        {rank}
      </span>
      {children}
    </li>
  )
}
