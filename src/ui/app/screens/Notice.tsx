import type { ReactNode } from 'react'
import { WindowTitle } from '@/ui/shared/components/WindowTitle.tsx'

type NoticeProps = { title: string; description: string; children?: ReactNode }

export function Notice({ title, description, children }: NoticeProps) {
  return (
    <section
      className="absolute inset-0 grid min-h-dvh content-center justify-items-center bg-value px-4 pt-20 pb-6"
      role="alert"
    >
      <div className="outlined w-full max-w-140 overflow-clip bg-background">
        <WindowTitle>{title}</WindowTitle>
        <div className="grid gap-6 px-7 pt-6 pb-7 text-[1.375rem]/normal">
          <p className="m-0">{description}</p>
          {children}
        </div>
      </div>
    </section>
  )
}
