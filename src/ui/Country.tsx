import { useTranslation } from 'react-i18next'
import type { CountryCode } from '../content/competition.ts'

const FLAG_WIDTH = 30
const FLAG_HEIGHT = 20
const CROSS_PATH = 'M11 0V20M0 10H30'
const CROSS_WIDTH = 5
const INNER_CROSS_WIDTH = 2.4

const FLAG_SIZES = {
  normal: 'h-5.5 w-8.25',
  large: 'h-7.5 w-11.25',
}

type FlagDrawing =
  | { stripes: string[]; shield?: boolean }
  | { ground: string; cross: string; innerCross?: string }

const FLAGS: Record<CountryCode, FlagDrawing> = {
  AUT: { stripes: ['#c8102e', '#fff', '#c8102e'] },
  FIN: { ground: '#fff', cross: '#002f6c' },
  GER: { stripes: ['#000', '#dd0000', '#ffce00'] },
  NOR: { ground: '#ba0c2f', cross: '#fff', innerCross: '#00205b' },
  POL: { stripes: ['#fff', '#dc143c'] },
  SLO: { stripes: ['#fff', '#005da4', '#ed1c24'], shield: true },
}

type CountryProps = { code: CountryCode; size?: keyof typeof FLAG_SIZES }

export function Country({ code, size = 'normal' }: CountryProps) {
  const { t } = useTranslation()
  return (
    <span className="inline-flex items-center gap-2.5 align-middle">
      <svg
        viewBox="0 0 30 20"
        className={`shrink-0 outline-1 outline-foreground/25 ${FLAG_SIZES[size]}`}
        role="img"
        aria-label={t(`country.${code}`)}
      >
        <Flag drawing={FLAGS[code]} />
      </svg>
      <span aria-hidden="true">{code}</span>
    </span>
  )
}

function Flag({ drawing }: { drawing: FlagDrawing }) {
  if ('stripes' in drawing) {
    const stripeHeight = FLAG_HEIGHT / drawing.stripes.length
    return (
      <>
        {drawing.stripes.map((colour, index) => (
          <rect
            key={index}
            y={index * stripeHeight}
            width={FLAG_WIDTH}
            height={stripeHeight}
            fill={colour}
          />
        ))}
        {drawing.shield && <Shield />}
      </>
    )
  }
  return (
    <>
      <rect width={FLAG_WIDTH} height={FLAG_HEIGHT} fill={drawing.ground} />
      <path
        d={CROSS_PATH}
        fill="none"
        stroke={drawing.cross}
        strokeWidth={CROSS_WIDTH}
      />
      {drawing.innerCross && (
        <path
          d={CROSS_PATH}
          fill="none"
          stroke={drawing.innerCross}
          strokeWidth={INNER_CROSS_WIDTH}
        />
      )}
    </>
  )
}

function Shield() {
  return (
    <>
      <path
        d="M5.5 3.5h6v5.2q0 3.2-3 4.6q-3-1.4-3-4.6z"
        fill="#005da4"
        stroke="#ed1c24"
        strokeWidth="0.7"
      />
      <path
        d="M6 10l1.3-2 1.2-2.2 1.2 2.2 1.3 2q-.7 1.6-2.5 2.6q-1.8-1-2.5-2.6z"
        fill="#fff"
      />
    </>
  )
}
