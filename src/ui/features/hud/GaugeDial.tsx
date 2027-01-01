import type { ReactNode } from 'react'

type GaugeDialProps = { className?: string; children: ReactNode }

export function GaugeDial({ className, children }: GaugeDialProps) {
  return (
    <svg
      className={className}
      width="100%"
      height="100%"
      viewBox="-46 -46 92 92"
      aria-hidden="true"
    >
      <circle
        className="fill-gauge-face stroke-outline"
        r="44.88"
        strokeWidth="1.243"
      />
      {children}
    </svg>
  )
}
