import type { ComponentProps } from 'react'

type KeyCapProps = Pick<ComponentProps<'kbd'>, 'children' | 'aria-hidden'>

export function KeyCap(props: KeyCapProps) {
  return (
    <kbd
      {...props}
      className="rounded-control border px-3.25 py-1 text-lg/tight font-bold [font-family:inherit]"
    />
  )
}
