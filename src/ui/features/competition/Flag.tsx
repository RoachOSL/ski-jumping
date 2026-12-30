import type { CountryCode } from '@/content/competition.ts'

const FLAG_WIDTH = 30
const FLAG_HEIGHT = 20
const NORDIC_CROSS_PATH = 'M11 0V20M0 10H30'
const NORDIC_CROSS_WIDTH = 5
const INNER_CROSS_WIDTH = 2.4
const SHORT_CROSS_PATH = 'M15 4V16M9 10H21'
const SHORT_CROSS_WIDTH = 4
const DISC_RADIUS = 6

type FlagDrawing =
  | { kind: 'rows'; colours: string[]; wedge?: string; hasShield?: boolean }
  | { kind: 'columns'; colours: string[] }
  | { kind: 'nordicCross'; ground: string; cross: string; innerCross?: string }
  | { kind: 'shortCross'; ground: string; cross: string }
  | { kind: 'disc'; ground: string; disc: string }

const FLAGS: Record<CountryCode, FlagDrawing> = {
  AUT: { kind: 'rows', colours: ['#c8102e', '#fff', '#c8102e'] },
  CZE: { kind: 'rows', colours: ['#fff', '#d7141a'], wedge: '#11457e' },
  FIN: { kind: 'nordicCross', ground: '#fff', cross: '#002f6c' },
  GER: { kind: 'rows', colours: ['#000', '#dd0000', '#ffce00'] },
  ITA: { kind: 'columns', colours: ['#009246', '#fff', '#ce2b37'] },
  JPN: { kind: 'disc', ground: '#fff', disc: '#bc002d' },
  NOR: {
    kind: 'nordicCross',
    ground: '#ba0c2f',
    cross: '#fff',
    innerCross: '#00205b',
  },
  POL: { kind: 'rows', colours: ['#fff', '#dc143c'] },
  SLO: {
    kind: 'rows',
    colours: ['#fff', '#005da4', '#ed1c24'],
    hasShield: true,
  },
  SUI: { kind: 'shortCross', ground: '#da291c', cross: '#fff' },
}

export function Flag({ country }: { country: CountryCode }) {
  const drawing = FLAGS[country]
  switch (drawing.kind) {
    case 'rows':
      return (
        <>
          <Rows colours={drawing.colours} />
          {drawing.wedge && <path d="M0 0L15 10L0 20z" fill={drawing.wedge} />}
          {drawing.hasShield && <Shield />}
        </>
      )
    case 'columns':
      return <Columns colours={drawing.colours} />
    case 'nordicCross':
      return (
        <>
          <Ground colour={drawing.ground} />
          <Cross
            path={NORDIC_CROSS_PATH}
            colour={drawing.cross}
            width={NORDIC_CROSS_WIDTH}
          />
          {drawing.innerCross && (
            <Cross
              path={NORDIC_CROSS_PATH}
              colour={drawing.innerCross}
              width={INNER_CROSS_WIDTH}
            />
          )}
        </>
      )
    case 'shortCross':
      return (
        <>
          <Ground colour={drawing.ground} />
          <Cross
            path={SHORT_CROSS_PATH}
            colour={drawing.cross}
            width={SHORT_CROSS_WIDTH}
          />
        </>
      )
    case 'disc':
      return (
        <>
          <Ground colour={drawing.ground} />
          <circle
            cx={FLAG_WIDTH / 2}
            cy={FLAG_HEIGHT / 2}
            r={DISC_RADIUS}
            fill={drawing.disc}
          />
        </>
      )
  }
}

function Rows({ colours }: { colours: string[] }) {
  const height = FLAG_HEIGHT / colours.length
  return colours.map((colour, index) => (
    <rect
      key={index}
      y={index * height}
      width={FLAG_WIDTH}
      height={height}
      fill={colour}
    />
  ))
}

function Columns({ colours }: { colours: string[] }) {
  const width = FLAG_WIDTH / colours.length
  return colours.map((colour, index) => (
    <rect
      key={index}
      x={index * width}
      width={width}
      height={FLAG_HEIGHT}
      fill={colour}
    />
  ))
}

function Ground({ colour }: { colour: string }) {
  return <rect width={FLAG_WIDTH} height={FLAG_HEIGHT} fill={colour} />
}

type CrossProps = { path: string; colour: string; width: number }

function Cross({ path, colour, width }: CrossProps) {
  return <path d={path} fill="none" stroke={colour} strokeWidth={width} />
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
