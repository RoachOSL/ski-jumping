import { useTranslation } from 'react-i18next'
import { clamp } from '../simulation/exactMath.ts'

const WIDTH = 360
const HEIGHT = 56
const TRACK_Y = 28
const SIDE_MARGIN = 14
const FARTHEST_SHOWN = 14

export function TakeOffStrip({ x }: { x: number }) {
  const { t } = useTranslation()
  const middle = WIDTH / 2
  const shown = clamp(x / FARTHEST_SHOWN, -1, 1)
  const clickX = middle + shown * (middle - SIDE_MARGIN)
  return (
    <svg
      className="take-off-strip"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={t('takeOffStrip.title')}
    >
      <line
        className="take-off-track"
        x1={SIDE_MARGIN}
        x2={middle}
        y1={TRACK_Y}
        y2={TRACK_Y}
      />
      <line
        className="take-off-edge"
        x1={middle}
        x2={middle}
        y1={TRACK_Y - 10}
        y2={TRACK_Y + 10}
      />
      <circle className="graph-dot" cx={clickX} cy={TRACK_Y} r={6} />
      <text x={middle} y={12} textAnchor="middle">
        {t('takeOffStrip.edge')}
      </text>
      <text x={clickX} y={HEIGHT - 6} textAnchor="middle">
        {t('takeOffStrip.you')}
      </text>
    </svg>
  )
}
