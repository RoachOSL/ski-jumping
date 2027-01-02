const GLOW_OPACITY = 0.22
const GLOW_BANDS = [
  { share: 0.8, className: 'stroke-gauge-glow' },
  { share: 0.64, className: 'stroke-gauge-glow' },
  { share: 0.48, className: 'stroke-gauge-glow-core' },
  { share: 0.32, className: 'stroke-gauge-glow-core' },
  { share: 0.16, className: 'stroke-gauge-glow-core' },
]

type LitTargetProps = { path: string; width: number }

export function LitTarget({ path, width }: LitTargetProps) {
  return (
    <g className="invisible fill-none group-data-active:visible">
      <path
        className="stroke-gauge-target-active"
        strokeWidth={width}
        d={path}
      />
      {GLOW_BANDS.map(({ share, className }) => (
        <path
          key={share}
          className={className}
          strokeWidth={width * share}
          opacity={GLOW_OPACITY}
          d={path}
        />
      ))}
    </g>
  )
}
