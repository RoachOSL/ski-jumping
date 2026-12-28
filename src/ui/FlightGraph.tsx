import { useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { PathPoint } from '../simulation/explainJump.ts'

type FlightGraphProps = { path: PathPoint[]; bestPath: PathPoint[] }

const WIDTH = 360
const HEIGHT = 130
const MARGIN = { top: 10, right: 8, bottom: 20, left: 24 }
const DISTANCE_STEP = 40
const HEIGHT_STEP = 2

export function FlightGraph({ path, bestPath }: FlightGraphProps) {
  const { t } = useTranslation()
  const [pointed, setPointed] = useState<PathPoint | null>(null)
  const allPoints = [...path, ...bestPath]
  const longest = Math.max(...allPoints.map(({ distance }) => distance))
  const highest = Math.max(...allPoints.map(({ height }) => height))
  const innerWidth = WIDTH - MARGIN.left - MARGIN.right
  const innerHeight = HEIGHT - MARGIN.top - MARGIN.bottom
  const xOf = (distance: number) =>
    MARGIN.left + (distance / longest) * innerWidth
  const yOf = (height: number) =>
    MARGIN.top + (1 - height / highest) * innerHeight
  const lineOf = (points: PathPoint[]) =>
    points
      .map(({ distance, height }) => `${xOf(distance)},${yOf(height)}`)
      .join(' ')

  function point(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const distance =
      ((((event.clientX - box.left) / box.width) * WIDTH - MARGIN.left) /
        innerWidth) *
      longest
    setPointed(
      path.reduce((nearest, candidate) =>
        Math.abs(candidate.distance - distance) <
        Math.abs(nearest.distance - distance)
          ? candidate
          : nearest,
      ),
    )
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
        {ticks(highest, HEIGHT_STEP).map((height) => (
          <g key={height}>
            <line
              className="graph-grid"
              x1={MARGIN.left}
              x2={WIDTH - MARGIN.right}
              y1={yOf(height)}
              y2={yOf(height)}
            />
            <text x={MARGIN.left - 6} y={yOf(height) + 4} textAnchor="end">
              {height}
            </text>
          </g>
        ))}
        {ticks(longest, DISTANCE_STEP).map((distance) => (
          <text
            key={distance}
            x={xOf(distance)}
            y={HEIGHT - 4}
            textAnchor="middle"
          >
            {distance}
          </text>
        ))}
        <polyline className="graph-best" points={lineOf(bestPath)} />
        <polyline className="graph-yours" points={lineOf(path)} />
        {pointed && (
          <>
            <line
              className="graph-pointer"
              x1={xOf(pointed.distance)}
              x2={xOf(pointed.distance)}
              y1={MARGIN.top}
              y2={HEIGHT - MARGIN.bottom}
            />
            <circle
              className="graph-dot"
              cx={xOf(pointed.distance)}
              cy={yOf(pointed.height)}
              r={4}
            />
          </>
        )}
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

function ticks(highest: number, step: number): number[] {
  return Array.from(
    { length: Math.floor(highest / step) + 1 },
    (_, index) => index * step,
  )
}
