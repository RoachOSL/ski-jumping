import type { ReactNode } from 'react'

type NoticeProps = { title: string; description: string; children?: ReactNode }

export function Notice({ title, description, children }: NoticeProps) {
  return (
    <section
      className="absolute inset-0 grid min-h-dvh content-center justify-items-center gap-2 bg-background px-4 pt-20 pb-6 text-center"
      role="alert"
    >
      <h2>{title}</h2>
      <p>{description}</p>
      {children}
    </section>
  )
}
