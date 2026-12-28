import type { HillDefinition } from '../content/hill.ts'
import { cosine, PI, sine, tangent } from './exactMath.ts'
import { createTrack, type Point, type Track } from './track.ts'

const DEGREE = PI / 180
const FINE_SPACING = 0.02
const HILL_SIZE_RATIO = 0.9
const STEEPEST_INRUN_DEGREES = 37
const STEEPEST_LANDING_DEGREES = 37
const SHORTEST_OUTRUN = 45

export type Hill = {
  id: string
  name: string
  kPoint: number
  hillSize: number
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
  return {
    id: definition.id,
    name: definition.name,
    kPoint,
    hillSize: kPoint / HILL_SIZE_RATIO,
    tableAngle,
    inrun: createTrack(inrunPoints(definition, tableAngle)),
    landing,
    distanceAt: (x) => kPoint + landing.lengthAt(x) - kPointLength,
    xAtDistance: (distance) =>
      landing.sampleAtLength(distance - kPoint + kPointLength, position).x,
  }
}

export function findNormProblems(definition: HillDefinition): string[] {
  const { kPoint, heightToLength } = definition
  const lowestRatio = kPoint / 800 + 0.4
  const highestRatio = kPoint / 1000 + 0.48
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

function tableAngleDegrees(kPoint: number): number {
  return kPoint / 30 + 7.4
}

function steepestLandingDegrees(definition: HillDefinition): number {
  return (
    definition.landingAngleDegrees +
    0.5 * tableAngleDegrees(definition.kPoint) -
    2.5
  )
}

function kPointPosition({ kPoint, heightToLength }: HillDefinition): Point {
  const x = kPoint / Math.sqrt(1 + heightToLength * heightToLength)
  return { x, y: -heightToLength * x }
}

function inrunPoints(definition: HillDefinition, tableAngle: number): Point[] {
  const straightAngle = definition.inrunAngleDegrees * DEGREE
  const turn = straightAngle - tableAngle
  const curveLength =
    2 * definition.inrunCurveRadius * sine(turn) * cosine(turn) * cosine(turn)
  const bend = tangent(turn) / (3 * curveLength * curveLength)
  const forward = { x: cosine(straightAngle), y: -sine(straightAngle) }
  const upward = { x: sine(straightAngle), y: cosine(straightAngle) }
  const offsetOnCurve = (along: number): Point => {
    const lift = bend * along * along * along
    return {
      x: along * forward.x + lift * upward.x,
      y: along * forward.y + lift * upward.y,
    }
  }

  const tableStart = {
    x: -definition.tableLength * cosine(tableAngle),
    y: definition.tableLength * sine(tableAngle),
  }
  const curveSteps = Math.ceil(curveLength / FINE_SPACING)
  const curveOffsets = Array.from({ length: curveSteps + 1 }, (_, index) =>
    offsetOnCurve((curveLength * index) / curveSteps),
  )
  const curveEnd = offsetOnCurve(curveLength)
  const curveStart = {
    x: tableStart.x - curveEnd.x,
    y: tableStart.y - curveEnd.y,
  }
  const straightLength =
    definition.inrunLength - definition.tableLength - lengthOf(curveOffsets)

  const points: Point[] = [
    {
      x: curveStart.x - straightLength * forward.x,
      y: curveStart.y - straightLength * forward.y,
    },
    ...curveOffsets.map((offset) => ({
      x: curveStart.x + offset.x,
      y: curveStart.y + offset.y,
    })),
  ]
  points.push({ x: 0, y: 0 })
  return points
}

function lengthOf(points: Point[]): number {
  let length = 0
  let previous = points[0]
  for (const point of points) {
    if (previous) {
      const run = point.x - previous.x
      const rise = point.y - previous.y
      length += Math.sqrt(run * run + rise * rise)
    }
    previous = point
  }
  return length
}

function landingPoints(definition: HillDefinition): Point[] {
  const { kPoint, landingAreaRadius, transitionRadius } = definition
  const kAngle = definition.landingAngleDegrees * DEGREE
  const steepestAngle = steepestLandingDegrees(definition) * DEGREE
  const endAngle =
    kAngle - (kPoint / HILL_SIZE_RATIO - kPoint) / landingAreaRadius
  const kPosition = kPointPosition(definition)
  const onArc = (angle: number): Point => ({
    x: kPosition.x + landingAreaRadius * (sine(kAngle) - sine(angle)),
    y: kPosition.y + landingAreaRadius * (cosine(kAngle) - cosine(angle)),
  })

  const knollEnd = onArc(steepestAngle)
  const knollStartSlope = -tangent(steepestAngle / 6)
  const knollEndSlope = -tangent(steepestAngle)
  const meanSlope = (knollEnd.y + definition.tableHeight) / knollEnd.x
  const quadratic =
    (3 * meanSlope - 2 * knollStartSlope - knollEndSlope) / knollEnd.x
  const cubic =
    (knollStartSlope + knollEndSlope - 2 * meanSlope) /
    (knollEnd.x * knollEnd.x)

  const points: Point[] = []
  const knollSteps = Math.ceil(knollEnd.x / FINE_SPACING)
  for (let index = 0; index < knollSteps; index++) {
    const x = (knollEnd.x * index) / knollSteps
    points.push({
      x,
      y:
        -definition.tableHeight +
        x * (knollStartSlope + x * (quadratic + x * cubic)),
    })
  }

  const arcSteps = Math.ceil(
    ((steepestAngle - endAngle) * landingAreaRadius) / FINE_SPACING,
  )
  for (let index = 0; index < arcSteps; index++) {
    points.push(
      onArc(steepestAngle + ((endAngle - steepestAngle) * index) / arcSteps),
    )
  }

  const transitionStart = onArc(endAngle)
  const transitionLength = transitionRadius * tangent(endAngle)
  const flatHeight =
    transitionStart.y -
    (transitionLength * transitionLength) / (2 * transitionRadius)
  const transitionSteps = Math.ceil(transitionLength / FINE_SPACING)
  for (let index = 0; index <= transitionSteps; index++) {
    const remaining = transitionLength * (1 - index / transitionSteps)
    points.push({
      x: transitionStart.x + transitionLength - remaining,
      y: flatHeight + (remaining * remaining) / (2 * transitionRadius),
    })
  }
  points.push({
    x: transitionStart.x + transitionLength + definition.outrunLength,
    y: flatHeight,
  })
  return points
}
