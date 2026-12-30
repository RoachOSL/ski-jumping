import { useTranslation } from 'react-i18next'
import { clamp } from '../simulation/exactMath.ts'

const WIDTH = 360
const HEIGHT = 74
const TRACK_Y = 36
const SIDE_MARGIN = 20
const LABEL_FONT_SIZE = 18
const FARTHEST_SHOWN = 14

export function TakeOffStrip({ x }: { x: number }) {
  const { t } = useTranslation()
  const middle = WIDTH / 2
  const shown = clamp(x / FARTHEST_SHOWN, -1, 1)
  const clickX = middle + shown * (middle - SIDE_MARGIN)
  return (
    <svg
      className="block w-full fill-muted-foreground"
      fontSize={LABEL_FONT_SIZE}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={t('takeOffStrip.title')}
    >
      <line
        className="stroke-muted-foreground stroke-3"
        x1={SIDE_MARGIN}
        x2={middle}
        y1={TRACK_Y}
        y2={TRACK_Y}
      />
      <line
        className="stroke-edge stroke-4"
        x1={middle}
        x2={middle}
        y1={TRACK_Y - 10}
        y2={TRACK_Y + 10}
      />
      <circle
        className="fill-graph-yours stroke-background stroke-2"
        cx={clickX}
        cy={TRACK_Y}
        r={6}
      />
      <text x={middle} y={16} textAnchor="middle">
        {t('takeOffStrip.edge')}
      </text>
      <text x={clickX} y={HEIGHT - 6} textAnchor="middle">
        {t('takeOffStrip.you')}
      </text>
    </svg>
  )
}
