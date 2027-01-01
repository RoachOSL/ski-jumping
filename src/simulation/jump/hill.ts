import type { HillDefinition } from '../../content/hill.ts'
import {
  cosine,
  DEGREE,
  sine,
  tangent,
  vectorLength,
} from '../../shared/exactMath.ts'
import { createTrack, type Point, type Track } from './track.ts'

const FINE_SPACING = 0.02
const HILL_SIZE_RATIO = 0.9
const STEEPEST_INRUN_DEGREES = 37
const STEEPEST_LANDING_DEGREES = 37
const SHORTEST_OUTRUN = 45
const LOWEST_HEIGHT_TO_LENGTH = { divisor: 800, base: 0.4 }
const HIGHEST_HEIGHT_TO_LENGTH = { divisor: 1000, base: 0.48 }
const TABLE_ANGLE_DEGREES = { divisor: 30, base: 7.4 }
const STEEPEST_ANGLE_REDUCTION_DEGREES = 2.5
const KNOLL_START_DIVISOR = 6

export type Hill = {
  id: string
  name: string
  kPoint: number
  hillSize: number
  fallLineDistance: number
  tableAngle: number
  inrun: Track
  landing: Track
  distanceAt: (x: number) => number
  xAtDistance: (distance: number) => number
}

export function createHill(definition: HillDefinition): Hill {
  const problems = findNormProblems(definition)
  if (problems.length > 0) {
    throw new Error(`Hill ${definition.id}: ${problems.join('; ')}`)
  }
  const { kPoint } = definition
  const tableAngle = tableAngleDegrees(kPoint) * DEGREE
  const landing = createTrack(landingPoints(definition))
  const kPointLength = landing.lengthAt(kPointPosition(definition).x)
  const position = { x: 0, y: 0, slope: 0, curvature: 0 }
  const distanceAt = (x: number) => kPoint + landing.lengthAt(x) - kPointLength
  return {
    id: definition.id,
    name: definition.name,
    kPoint,
    hillSize: kPoint / HILL_SIZE_RATIO,
    fallLineDistance: distanceAt(landing.endX - definition.outrunLength),
    tableAngle,
    inrun: createTrack(inrunPoints(definition, tableAngle)),
    landing,
    distanceAt,
    xAtDistance: (distance) =>
      landing.sampleAtLength(distance - kPoint + kPointLength, position).x,
  }
}

export function findNormProblems(definition: HillDefinition): string[] {
  const { kPoint, heightToLength } = definition
  const lowestRatio = normValue(kPoint, LOWEST_HEIGHT_TO_LENGTH)
  const highestRatio = normValue(kPoint, HIGHEST_HEIGHT_TO_LENGTH)
  const problems: string[] = []
  if (heightToLength < lowestRatio || heightToLength > highestRatio) {
    problems.push(
      `heightToLength must be between ${lowestRatio} and ${highestRatio}`,
    )
  }
  if (definition.inrunAngleDegrees > STEEPEST_INRUN_DEGREES) {
    problems.push(`inrunAngleDegrees must be at most ${STEEPEST_INRUN_DEGREES}`)
  }
  if (steepestLandingDegrees(definition) > STEEPEST_LANDING_DEGREES) {
    problems.push('landingAngleDegrees makes the slope too steep')
  }
  if (definition.outrunLength < SHORTEST_OUTRUN) {
    problems.push(`outrunLength must be at least ${SHORTEST_OUTRUN}`)
  }
  return problems
}

function normValue(
  kPoint: number,
  { divisor, base }: { divisor: number; base: number },
): number {
  return kPoint / divisor + base
}

function tableAngleDegrees(kPoint: number): number {
  return normValue(kPoint, TABLE_ANGLE_DEGREES)
}

function steepestLandingDegrees(definition: HillDefinition): number {
  return (
    definition.landingAngleDegrees +
    0.5 * tableAngleDegrees(definition.kPoint) -
    STEEPEST_ANGLE_REDUCTION_DEGREES
  )
}

function kPointPosition({ kPoint, heightToLength }: HillDefinition): Point {
  const x = kPoint / vectorLength(1, heightToLength)
  return { x, y: -heightToLength * x }
}

function inrunPoints(definition: HillDefinition, tableAngle: number): Point[] {
  const { inrunLength, inrunCurveRadius, tableLength } = definition
  const straightAngle = definition.inrunAngleDegrees * DEGREE
  const curve = createInrunCurve(inrunCurveRadius, straightAngle, tableAngle)
  const curveSteps = Math.ceil(curve.length / FINE_SPACING)
  const curveOffsets = Array.from({ length: curveSteps + 1 }, (_, index) =>
    curve.offsetAt((curve.length * index) / curveSteps),
  )
  const curveEnd = curve.offsetAt(curve.length)
  const curveStart = {
    x: -tableLength * cosine(tableAngle) - curveEnd.x,
    y: tableLength * sine(tableAngle) - curveEnd.y,
  }
  const straightLength = inrunLength - tableLength - lengthOf(curveOffsets)

  return [
    {
      x: curveStart.x - straightLength * cosine(straightAngle),
      y: curveStart.y + straightLength * sine(straightAngle),
    },
    ...curveOffsets.map((offset) => ({
      x: curveStart.x + offset.x,
      y: curveStart.y + offset.y,
    })),
    { x: 0, y: 0 },
  ]
}

function createInrunCurve(
  radius: number,
  straightAngle: number,
  tableAngle: number,
) {
  const turn = straightAngle - tableAngle
  const length = 2 * radius * sine(turn) * cosine(turn) * cosine(turn)
  const bend = tangent(turn) / (3 * length * length)
  const forward = { x: cosine(straightAngle), y: -sine(straightAngle) }
  const upward = { x: sine(straightAngle), y: cosine(straightAngle) }

  function offsetAt(along: number): Point {
    const lift = bend * along * along * along
    return {
      x: along * forward.x + lift * upward.x,
      y: along * forward.y + lift * upward.y,
    }
  }

  return { length, offsetAt }
}

function lengthOf(points: Point[]): number {
  let length = 0
  let previous = points[0]
  for (const point of points) {
    if (previous) {
      const run = point.x - previous.x
      const rise = point.y - previous.y
      length += vectorLength(run, rise)
    }
    previous = point
  }
  return length
}

function landingPoints(definition: HillDefinition): Point[] {
  const { kPoint, landingAreaRadius } = definition
  const steepestAngle = steepestLandingDegrees(definition) * DEGREE
  const endAngle =
    definition.landingAngleDegrees * DEGREE -
    (kPoint / HILL_SIZE_RATIO - kPoint) / landingAreaRadius
  return [
    ...knollPoints(definition, steepestAngle),
    ...landingAreaPoints(definition, steepestAngle, endAngle),
    ...outrunPoints(definition, endAngle),
  ]
}

function knollPoints(
  definition: HillDefinition,
  steepestAngle: number,
): Point[] {
  const { tableHeight } = definition
  const end = landingAreaPoint(definition, steepestAngle)
  const startSlope = -tangent(steepestAngle / KNOLL_START_DIVISOR)
  const endSlope = -tangent(steepestAngle)
  const meanSlope = (end.y + tableHeight) / end.x
  const quadratic = (3 * meanSlope - 2 * startSlope - endSlope) / end.x
  const cubic = (startSlope + endSlope - 2 * meanSlope) / (end.x * end.x)
  const steps = Math.ceil(end.x / FINE_SPACING)
  return Array.from({ length: steps }, (_, index) => {
    const x = (end.x * index) / steps
    return {
      x,
      y: -tableHeight + x * (startSlope + x * (quadratic + x * cubic)),
    }
  })
}

function landingAreaPoints(
  definition: HillDefinition,
  startAngle: number,
  endAngle: number,
): Point[] {
  const length = (startAngle - endAngle) * definition.landingAreaRadius
  const steps = Math.ceil(length / FINE_SPACING)
  return Array.from({ length: steps }, (_, index) =>
    landingAreaPoint(
      definition,
      startAngle + ((endAngle - startAngle) * index) / steps,
    ),
  )
}

function landingAreaPoint(definition: HillDefinition, angle: number): Point {
  const { landingAreaRadius } = definition
  const kAngle = definition.landingAngleDegrees * DEGREE
  const kPosition = kPointPosition(definition)
  return {
    x: kPosition.x + landingAreaRadius * (sine(kAngle) - sine(angle)),
    y: kPosition.y + landingAreaRadius * (cosine(kAngle) - cosine(angle)),
  }
}

function outrunPoints(definition: HillDefinition, startAngle: number): Point[] {
  const { transitionRadius, outrunLength } = definition
  const start = landingAreaPoint(definition, startAngle)
  const curveLength = transitionRadius * tangent(startAngle)
  const flatHeight =
    start.y - (curveLength * curveLength) / (2 * transitionRadius)
  const steps = Math.ceil(curveLength / FINE_SPACING)
  const curve = Array.from({ length: steps + 1 }, (_, index) => {
    const remaining = curveLength * (1 - index / steps)
    return {
      x: start.x + curveLength - remaining,
      y: flatHeight + (remaining * remaining) / (2 * transitionRadius),
    }
  })
  return [...curve, { x: start.x + curveLength + outrunLength, y: flatHeight }]
}
