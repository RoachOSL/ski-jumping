import type { ScoringRules } from '../../content/scoring.ts'

const TENTHS_PER_UNIT = 10
export const HALF_METRE = 0.5

export type JudgedMark = { mark: number; isCounted: boolean }
export type JumpPoints = {
  distance: number
  judgesPoints: number
  windPoints: number
}

function toTenths(value: number): number {
  return Math.round(value * TENTHS_PER_UNIT)
}

function distancePointsTenths(
  distance: number,
  kPoint: number,
  rules: ScoringRules,
): number {
  const gain = Math.round((distance - kPoint) * toTenths(rules.pointsPerMetre))
  return Math.max(0, toTenths(rules.kPointPoints) + gain)
}

export function distancePoints(
  distance: number,
  kPoint: number,
  rules: ScoringRules,
): number {
  return distancePointsTenths(distance, kPoint, rules) / TENTHS_PER_UNIT
}

export function windPoints(
  averageHeadwind: number,
  rules: ScoringRules,
): number {
  const metresPerWindSpeed =
    averageHeadwind > 0
      ? rules.metresPerWindSpeed.headwind
      : rules.metresPerWindSpeed.tailwind
  const gainedMetres = averageHeadwind * metresPerWindSpeed
  const gainedPoints = gainedMetres * rules.pointsPerMetre
  return (0 - toTenths(gainedPoints)) / TENTHS_PER_UNIT
}

export function totalPoints(
  jump: JumpPoints,
  kPoint: number,
  rules: ScoringRules,
): number {
  const points =
    distancePointsTenths(jump.distance, kPoint, rules) +
    toTenths(jump.judgesPoints) +
    toTenths(jump.windPoints)
  return Math.max(0, points) / TENTHS_PER_UNIT
}

export function judgeMarks(marks: number[], rules: ScoringRules): JudgedMark[] {
  const dropCount = (marks.length - rules.countedMarks) / 2
  const countedPositions = marks
    .map((mark, position) => ({ mark, position }))
    .sort(({ mark }, { mark: otherMark }) => mark - otherMark)
    .slice(dropCount, dropCount + rules.countedMarks)
    .map(({ position }) => position)
  return marks.map((mark, position) => ({
    mark,
    isCounted: countedPositions.includes(position),
  }))
}

export function sumCountedMarks(marks: JudgedMark[]): number {
  return marks.reduce(
    (sum, { mark, isCounted }) => (isCounted ? sum + mark : sum),
    0,
  )
}

export function sumPoints(points: number[]): number {
  return (
    points.reduce((sum, value) => sum + toTenths(value), 0) / TENTHS_PER_UNIT
  )
}

export function placeAmong(points: number, otherPoints: number[]): number {
  return otherPoints.filter((other) => other > points).length + 1
}

export function lengthToLead(
  leaderPoints: number,
  jump: Omit<JumpPoints, 'distance'>,
  kPoint: number,
  rules: ScoringRules,
): number {
  let distance = 0
  while (totalPoints({ ...jump, distance }, kPoint, rules) <= leaderPoints) {
    distance += HALF_METRE
  }
  return distance
}
