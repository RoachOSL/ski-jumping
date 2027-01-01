import { useTranslation } from 'react-i18next'
import { LARGE_HILL } from '@/content/hill.ts'
import type { PathPoint } from '@/simulation/jump/explainJump.ts'
import { createHill } from '@/simulation/jump/hill.ts'
import { scoredDistance } from '@/simulation/jump/jump.ts'
import { HeightTable } from './HeightTable.tsx'
import { createProfile, PROFILE, type Profile } from './jumpProfile.ts'
import { createOneDecimalFormat } from '@/ui/shared/utils/oneDecimalFormat.ts'

type JumpProfileProps = {
  path: PathPoint[]
  bestPath: PathPoint[]
  distance: number
}

const HILL = createHill(LARGE_HILL)

const TABLE_X = -2000
const TABLE_WIDTH = 2044
const TABLE_HEIGHT = 3000
const DRAWN_POSTS = [60, 80, 100]
const POST_WIDTH = 60
const POST_HALF_WIDTH = POST_WIDTH / 2
const POST_HEIGHT = 32
const POST_LINE_DROP = 30
const POST_CORNER_RADIUS = 3
const POST_FONT_SIZE = 21
const POST_CAPTION_FONT_SIZE = 18
const POST_NUMBER_BASELINE = 22
const POST_CAPTION_BASELINE = 20
const SNOW_STROKE_WIDTH = 2
const BEST_END_RADIUS = 7
const OWN_END_RADIUS = 9
const BEST_STROKE_WIDTH = 3
const OWN_STROKE_WIDTH = 6
const OWN_END_STROKE_WIDTH = 2

const POST_CLASSES = {
  plain: 'stroke-post fill-post',
  kPoint: 'stroke-post-k-point fill-post-k-point',
  hillSize: 'stroke-post-hill-size fill-post-hill-size',
}

type PostKind = keyof typeof POST_CLASSES

const POST_STROKE_WIDTHS = { plain: 2, kPoint: 4, hillSize: 4 }

const LEGEND_LINES = {
  yours: 'w-full border-0 border-t-[0.3125rem] border-solid border-graph-yours',
  best: 'w-full border-0 border-t-[0.25rem] border-dashed border-graph-best',
}

export function JumpProfile({ path, bestPath, distance }: JumpProfileProps) {
  const { t, i18n } = useTranslation()
  const bestDistance = lastDistance(bestPath)
  const longestDistance = Math.max(distance, bestDistance)
  const profile = createProfile(HILL, longestDistance)
  const metreFormat = createOneDecimalFormat(i18n.language)
  const lengthText = (metres: number) =>
    t('result.length', { metres: metreFormat.format(metres) })

  return (
    <figure className="relative m-0 min-h-0 overflow-hidden">
      <svg
        className="absolute inset-0 size-full overflow-visible"
        viewBox={`0 0 ${PROFILE.width} ${PROFILE.height}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={t('graph.title')}
      >
        <rect
          className="fill-title"
          x={TABLE_X}
          y={PROFILE.edgeY}
          width={TABLE_WIDTH}
          height={TABLE_HEIGHT}
        />
        <polygon
          className="fill-snow stroke-foreground"
          strokeWidth={SNOW_STROKE_WIDTH}
          points={profile.snowOutline}
        />
        <Posts
          positionOf={profile.positionOf}
          kPointLabel={t('graph.kPoint')}
          hillSizeLabel={t('graph.hillSize')}
        />
        <FlightPaths profile={profile} path={path} bestPath={bestPath} />
      </svg>
      <figcaption className="absolute top-7 right-27.5 grid grid-cols-[2.875rem_auto_auto] items-center gap-x-3.5 gap-y-2 text-xl font-semibold">
        <LegendRow lineClassName={LEGEND_LINES.yours} label={t('graph.yours')}>
          {lengthText(distance)}
        </LegendRow>
        <LegendRow lineClassName={LEGEND_LINES.best} label={t('graph.best')}>
          {lengthText(scoredDistance(bestDistance))}
        </LegendRow>
      </figcaption>
      <HeightTable
        path={path}
        bestPath={bestPath}
        longestDistance={longestDistance}
      />
    </figure>
  )
}

type PostsProps = {
  positionOf: Profile['positionOf']
  kPointLabel: string
  hillSizeLabel: string
}

function Posts({ positionOf, kPointLabel, hillSizeLabel }: PostsProps) {
  return (
    <>
      {DRAWN_POSTS.map((distance) => (
        <Post
          key={distance}
          distance={distance}
          kind="plain"
          positionOf={positionOf}
        />
      ))}
      <Post
        distance={HILL.kPoint}
        kind="kPoint"
        caption={kPointLabel}
        positionOf={positionOf}
      />
      <Post
        distance={HILL.hillSize}
        kind="hillSize"
        caption={hillSizeLabel}
        positionOf={positionOf}
      />
    </>
  )
}

type PostProps = {
  distance: number
  kind: PostKind
  positionOf: Profile['positionOf']
  caption?: string
}

function Post({ distance, kind, positionOf, caption }: PostProps) {
  const slope = positionOf({ distance, height: 0 })
  const boxTop = slope.y + POST_LINE_DROP
  const postClass = POST_CLASSES[kind]
  return (
    <g>
      <line
        className={postClass}
        strokeWidth={POST_STROKE_WIDTHS[kind]}
        x1={slope.x}
        x2={slope.x}
        y1={slope.y}
        y2={boxTop}
      />
      <rect
        className={postClass}
        x={slope.x - POST_HALF_WIDTH}
        y={boxTop}
        width={POST_WIDTH}
        height={POST_HEIGHT}
        rx={POST_CORNER_RADIUS}
      />
      <text
        className="fill-primary-foreground font-bold"
        x={slope.x}
        y={boxTop + POST_NUMBER_BASELINE}
        fontSize={POST_FONT_SIZE}
        textAnchor="middle"
      >
        {Math.round(distance)}
      </text>
      {caption && (
        <text
          className="fill-muted-foreground font-semibold"
          x={slope.x}
          y={boxTop + POST_HEIGHT + POST_CAPTION_BASELINE}
          fontSize={POST_CAPTION_FONT_SIZE}
          textAnchor="middle"
        >
          {caption}
        </text>
      )}
    </g>
  )
}

type FlightPathsProps = {
  profile: Profile
  path: PathPoint[]
  bestPath: PathPoint[]
}

function FlightPaths({ profile, path, bestPath }: FlightPathsProps) {
  const ownEnd = endOf(profile, path)
  const bestEnd = endOf(profile, bestPath)
  return (
    <>
      <polyline
        className="fill-none stroke-graph-best"
        strokeWidth={BEST_STROKE_WIDTH}
        strokeDasharray="9 7"
        points={profile.lineOf(bestPath)}
      />
      {bestEnd && (
        <circle
          className="fill-graph-best"
          cx={bestEnd.x}
          cy={bestEnd.y}
          r={BEST_END_RADIUS}
        />
      )}
      <polyline
        className="fill-none stroke-graph-yours"
        strokeWidth={OWN_STROKE_WIDTH}
        points={profile.lineOf(path)}
      />
      {ownEnd && (
        <circle
          className="fill-graph-yours stroke-foreground"
          strokeWidth={OWN_END_STROKE_WIDTH}
          cx={ownEnd.x}
          cy={ownEnd.y}
          r={OWN_END_RADIUS}
        />
      )}
    </>
  )
}

function endOf(profile: Profile, path: PathPoint[]) {
  const last = path.at(-1)
  return last ? profile.positionOf(last) : null
}

type LegendRowProps = {
  lineClassName: string
  label: string
  children: string
}

function LegendRow({ lineClassName, label, children }: LegendRowProps) {
  return (
    <>
      <span aria-hidden="true" className={lineClassName} />
      <span>{label}</span>
      <strong className="text-right tabular-nums">{children}</strong>
    </>
  )
}

function lastDistance(path: PathPoint[]): number {
  return path.at(-1)?.distance ?? 0
}
