import type { ComponentProps } from 'react'

export function Select(props: ComponentProps<'select'>) {
  return (
    <span className="relative block">
      <select {...props} className="form-field appearance-none pr-12" />
      <svg
        aria-hidden="true"
        viewBox="0 0 24 14"
        className="pointer-events-none absolute top-1/2 right-4 h-2.5 w-4.25 -translate-y-1/2 fill-none stroke-current stroke-3"
      >
        <path d="M2 2l10 10L22 2" />
      </svg>
    </span>
  )
}
