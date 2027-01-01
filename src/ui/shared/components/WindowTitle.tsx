type WindowTitleProps = { id?: string; children: string }

export function WindowTitle({ id, children }: WindowTitleProps) {
  return (
    <h2
      id={id}
      className="m-0 flex min-h-17 items-center border-b border-border bg-title px-7 py-3 text-[1.75rem]/tight font-extrabold"
    >
      {children}
    </h2>
  )
}
