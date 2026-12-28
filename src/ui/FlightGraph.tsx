import { useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { PathPoint } from '../simulation/explainJump.ts'

type FlightGraphProps = { path: PathPoint[]; bestPath: PathPoint[] }

type Scale = ReturnType<typeof createScale>

const WIDTH = 360
const HEIGHT = 130
const MARGIN = { top: 10, right: 8, bottom: 20, left: 24 }
const DISTANCE_STEP = 40
const HEIGHT_STEP = 2

export function FlightGraph({ path, bestPath }: FlightGraphProps) {
  const { t } = useTranslation()
  const [pointed, setPointed] = useState<PathPoint | null>(null)
  const scale = createScale([...path, ...bestPath])

  function point(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * WIDTH
    setPointed(nearestPoint(path, scale.distanceAt(x)))
  }
  return (
    <figure className="graph">
      <figcaption>
        {t('graph.title')}
        <span className="graph-key graph-key-yours">{t('graph.yours')}</span>
        <span className="graph-key graph-key-best">{t('graph.best')}</span>
      </figcaption>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={t('graph.title')}
        onPointerMove={point}
        onPointerLeave={() => setPointed(null)}
      >
        <Axes scale={scale} />
        <polyline className="graph-best" points={scale.lineOf(bestPath)} />
        <polyline className="graph-yours" points={scale.lineOf(path)} />
        {pointed && <PointerMark scale={scale} point={pointed} />}
      </svg>
      <p className="graph-point">
        {pointed &&
          t('graph.point', {
            distance: pointed.distance.toFixed(0),
            height: pointed.height.toFixed(1),
          })}
      </p>
    </figure>
  )
}

function Axes({ scale }: { scale: Scale }) {
  return (
    <>
      {ticks(scale.highest, HEIGHT_STEP).map((height) => (
        <g key={height}>
          <line
            className="graph-grid"
            x1={MARGIN.left}
            x2={WIDTH - MARGIN.right}
            y1={scale.yOf(height)}
            y2={scale.yOf(height)}
          />
          <text x={MARGIN.left - 6} y={scale.yOf(height) + 4} textAnchor="end">
            {height}
          </text>
        </g>
      ))}
      {ticks(scale.longest, DISTANCE_STEP).map((distance) => (
        <text
          key={distance}
          x={scale.xOf(distance)}
          y={HEIGHT - 4}
          textAnchor="middle"
        >
          {distance}
        </text>
      ))}
    </>
  )
}

function PointerMark({ scale, point }: { scale: Scale; point: PathPoint }) {
  const x = scale.xOf(point.distance)
  return (
    <>
      <line
        className="graph-pointer"
        x1={x}
        x2={x}
        y1={MARGIN.top}
        y2={HEIGHT - MARGIN.bottom}
      />
      <circle className="graph-dot" cx={x} cy={scale.yOf(point.height)} r={4} />
    </>
  )
}

function createScale(points: PathPoint[]) {
  const longest = Math.max(...points.map(({ distance }) => distance))
  const highest = Math.max(...points.map(({ height }) => height))
  const innerWidth = WIDTH - MARGIN.left - MARGIN.right
  const innerHeight = HEIGHT - MARGIN.top - MARGIN.bottom

  function xOf(distance: number): number {
    return MARGIN.left + (distance / longest) * innerWidth
  }

  function yOf(height: number): number {
    return MARGIN.top + (1 - height / highest) * innerHeight
  }

  function distanceAt(x: number): number {
    return ((x - MARGIN.left) / innerWidth) * longest
  }

  function lineOf(line: PathPoint[]): string {
    return line
      .map(({ distance, height }) => `${xOf(distance)},${yOf(height)}`)
      .join(' ')
  }

  return { longest, highest, xOf, yOf, distanceAt, lineOf }
}

function nearestPoint(path: PathPoint[], distance: number): PathPoint {
  return path.reduce((nearest, candidate) =>
    Math.abs(candidate.distance - distance) <
    Math.abs(nearest.distance - distance)
      ? candidate
      : nearest,
  )
}

function ticks(highest: number, step: number): number[] {
  return Array.from(
    { length: Math.floor(highest / step) + 1 },
    (_, index) => index * step,
  )
}
