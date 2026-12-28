import type { ReactNode } from 'react'

type NoticeProps = { title: string; description: string; children?: ReactNode }

export function Notice({ title, description, children }: NoticeProps) {
  return (
    <section className="notice" role="alert">
      <h2>{title}</h2>
      <p>{description}</p>
      {children}
    </section>
  )
}
