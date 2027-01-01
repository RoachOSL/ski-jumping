import type { ReactNode } from 'react'

type PanelTitleProps = { id: string; children: ReactNode }

export function PanelTitle({ id, children }: PanelTitleProps) {
  return (
    <h2
      id={id}
      className="m-0 flex h-14 items-center border-b border-border bg-title px-5 text-[1.625rem]/tight font-extrabold"
    >
      {children}
    </h2>
  )
}
