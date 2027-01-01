import { useTranslation } from 'react-i18next'
import { clamp } from '@/shared/exactMath.ts'

const WIDTH = 360
const HEIGHT = 74
const TRACK_Y = 36
const SIDE_MARGIN = 20
const TRACK_END = WIDTH - SIDE_MARGIN
const MIDDLE = WIDTH / 2
const TRACK_WIDTH = 10
const POSITION_LINE_WIDTH = 3
const EDGE_LINE_WIDTH = 5
const EDGE_HALF_HEIGHT = 12
const EDGE_LABEL_Y = 16
const YOU_LABEL_Y = 68
const CLICK_RADIUS = 7
const CLICK_STROKE_WIDTH = 2
const LABEL_FONT_SIZE = 20
const FARTHEST_SHOWN = 14

export function TakeOffStrip({ x }: { x: number | null }) {
  const { t } = useTranslation()
  return (
    <svg
      className="block w-full font-semibold"
      fontSize={LABEL_FONT_SIZE}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={t('takeOffStrip.title')}
    >
      <line
        className="stroke-field"
        strokeWidth={TRACK_WIDTH}
        x1={SIDE_MARGIN}
        x2={TRACK_END}
        y1={TRACK_Y}
        y2={TRACK_Y}
      />
      <line
        className="stroke-muted-foreground"
        strokeWidth={POSITION_LINE_WIDTH}
        x1={SIDE_MARGIN}
        x2={MIDDLE}
        y1={TRACK_Y}
        y2={TRACK_Y}
      />
      <line
        className="stroke-edge"
        strokeWidth={EDGE_LINE_WIDTH}
        x1={MIDDLE}
        x2={MIDDLE}
        y1={TRACK_Y - EDGE_HALF_HEIGHT}
        y2={TRACK_Y + EDGE_HALF_HEIGHT}
      />
      <text
        className="fill-muted-foreground"
        x={MIDDLE}
        y={EDGE_LABEL_Y}
        textAnchor="middle"
      >
        {t('takeOffStrip.edge')}
      </text>
      {x !== null && <ClickMark x={x} />}
    </svg>
  )
}

function ClickMark({ x }: { x: number }) {
  const { t } = useTranslation()
  const shown = clamp(x / FARTHEST_SHOWN, -1, 1)
  const clickX = MIDDLE + shown * (MIDDLE - SIDE_MARGIN)
  return (
    <>
      <circle
        className="fill-graph-yours stroke-foreground"
        strokeWidth={CLICK_STROKE_WIDTH}
        cx={clickX}
        cy={TRACK_Y}
        r={CLICK_RADIUS}
      />
      <text
        className="fill-foreground"
        x={clickX}
        y={YOU_LABEL_Y}
        textAnchor="middle"
      >
        {t('takeOffStrip.you')}
      </text>
    </>
  )
}
