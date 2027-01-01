import { LARGE_HILL } from '@/content/hill.ts'
import { DEGREE, cosine, sine } from '@/shared/exactMath.ts'
import type { JumpState } from '@/simulation/jump/jump.ts'

export const SEGMENT_COUNT = 12

const GOOD_SEGMENT = SEGMENT_COUNT - 2
const BEST_SEGMENT = SEGMENT_COUNT - 1
const GOOD_SPEED_SHARE = 0.963
const BEST_SPEED_SHARE = 0.995

const RADIUS = 38
const BASE_ANGLE_DEGREES = -120
const DEGREES_PER_UNIT = 2
const SEGMENT_UNITS = 10
const SEGMENT_START_UNIT = 1
const SEGMENT_END_UNIT = 9

function segmentThreshold(segment: number): number {
  if (segment < GOOD_SEGMENT) {
    return (LARGE_HILL.bestEdgeSpeed * (segment + 1)) / BEST_SEGMENT
  }
  if (segment === GOOD_SEGMENT) {
    return LARGE_HILL.bestEdgeSpeed * GOOD_SPEED_SHARE
  }
  return LARGE_HILL.bestEdgeSpeed * BEST_SPEED_SHARE
}

export function shownSpeed({
  speed,
  edgeSpeed,
}: Pick<JumpState, 'speed' | 'edgeSpeed'>): number {
  return edgeSpeed > 0 ? edgeSpeed : speed
}

export function litSegments(speed: number): number {
  let count = 0
  for (let segment = 0; segment < SEGMENT_COUNT; segment++) {
    if (speed >= segmentThreshold(segment)) {
      count++
    }
  }
  return count
}

export function isBestSegment(segment: number): boolean {
  return segment === GOOD_SEGMENT || segment === BEST_SEGMENT
}

function point(angleDegrees: number): string {
  const angle = angleDegrees * DEGREE
  const x = RADIUS * sine(angle)
  const y = -RADIUS * cosine(angle)
  return `${x.toFixed(2)} ${y.toFixed(2)}`
}

function segmentAngle(segment: number, unit: number): number {
  return (
    BASE_ANGLE_DEGREES + DEGREES_PER_UNIT * (SEGMENT_UNITS * segment + unit)
  )
}

export function segmentPath(segment: number): string {
  const start = point(segmentAngle(segment, SEGMENT_START_UNIT))
  const end = point(segmentAngle(segment, SEGMENT_END_UNIT))
  return `M ${start} A ${RADIUS} ${RADIUS} 0 0 1 ${end}`
}
