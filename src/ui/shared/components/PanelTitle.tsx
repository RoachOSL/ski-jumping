import type { ReactNode } from 'react'
import { cn } from '@/ui/shared/utils/cn.ts'

type PanelTitleProps = {
  id: string
  isAboveTable?: boolean
  children: ReactNode
}

export function PanelTitle({
  id,
  isAboveTable = false,
  children,
}: PanelTitleProps) {
  return (
    <h2
      id={id}
      className={cn(
        'm-0 flex h-14 items-center border-b bg-title px-5 text-[1.625rem]/tight font-extrabold',
        isAboveTable ? 'border-outline' : 'border-border',
      )}
    >
      {children}
    </h2>
  )
}
