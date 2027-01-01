import { cn } from '@/ui/shared/utils/cn.ts'

const MEDAL_FILLS: Record<number, string | undefined> = {
  1: 'fill-medal-gold',
  2: 'fill-medal-silver',
  3: 'fill-medal-bronze',
}

type PlaceMedalProps = {
  place: number
}

export function PlaceMedal({ place }: PlaceMedalProps) {
  const medalFill = MEDAL_FILLS[place]

  if (!medalFill) return <span>{place}</span>

  return (
    <svg
      viewBox="0 0 32 38"
      className="-ml-2.75 inline-block h-9.5 w-8 align-middle"
    >
      <circle
        cx={16}
        cy={19}
        r={14}
        strokeWidth={1}
        className={cn('stroke-outline', medalFill)}
      />
      <text
        x={16}
        y={25.7}
        textAnchor="middle"
        className="fill-current text-[20px] font-bold"
      >
        {place}
      </text>
    </svg>
  )
}
