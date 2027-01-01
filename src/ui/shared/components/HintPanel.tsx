import type { ReactNode } from 'react'
import { cn } from '../utils/cn.ts'
import { Panel } from './Panel.tsx'

type HintPanelProps = {
  symbol: ReactNode
  className: string
  children: ReactNode
}

export function HintPanel({ symbol, className, children }: HintPanelProps) {
  return (
    <Panel
      as="div"
      className={cn(
        'pointer-events-none absolute flex h-15 items-center gap-3.5 px-5 font-semibold whitespace-nowrap',
        className,
      )}
    >
      {symbol}
      <p className="m-0">{children}</p>
    </Panel>
  )
}
