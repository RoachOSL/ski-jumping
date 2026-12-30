import type { PathPoint } from '@/simulation/jump/explainJump.ts'
import { mix } from '@/simulation/exactMath.ts'
import type { Hill } from '@/simulation/jump/hill.ts'

export const PROFILE = {
  width: 1170,
  height: 548,
  edgeX: 44,
  edgeY: 137,
  lowestY: 400,
}

const SNOW_STEP = 2
const SNOW_MARGIN = 2000
const SHORTEST_FAR_DISTANCE = 150
const FAR_DISTANCE_MARGIN = 10
const STEPS_PER_UNIT = 10

type Scale = { hill: Hill; farX: number; scaleX: number; scaleY: number }

export function createProfile(hill: Hill, longestDistance: number) {
  const scale = createScale(hill, longestDistance)
  return {
    positionOf: (point: PathPoint) => positionOf(scale, point),
    lineOf: (path: PathPoint[]) => lineOf(scale, path),
    snowOutline: snowOutline(scale),
  }
}

export type Profile = ReturnType<typeof createProfile>

export function heightAtDistance(
  path: PathPoint[],
  distance: number,
): number | null {
  const nextIndex = path.findIndex((point) => point.distance >= distance)
  const next = path[nextIndex]
  if (!next) {
    return null
  }
  const previous = path[nextIndex - 1] ?? next
  const gap = next.distance - previous.distance
  const share = gap === 0 ? 1 : (distance - previous.distance) / gap
  return mix(previous.height, next.height, share)
}

function createScale(hill: Hill, longestDistance: number): Scale {
  const farDistance = Math.max(
    SHORTEST_FAR_DISTANCE,
    longestDistance + FAR_DISTANCE_MARGIN,
  )
  const farX = hill.xAtDistance(farDistance)
  return {
    hill,
    farX,
    scaleX: (PROFILE.width - PROFILE.edgeX) / farX,
    scaleY: (PROFILE.lowestY - PROFILE.edgeY) / -hill.landing.heightAt(farX),
  }
}

function slopePointAt(scale: Scale, metresX: number) {
  return {
    x: PROFILE.edgeX + metresX * scale.scaleX,
    y: PROFILE.edgeY - scale.hill.landing.heightAt(metresX) * scale.scaleY,
  }
}

function positionOf(scale: Scale, { distance, height }: PathPoint) {
  const onSlope = slopePointAt(scale, scale.hill.xAtDistance(distance))
  return { x: onSlope.x, y: onSlope.y - height * scale.scaleY }
}

function lineOf(scale: Scale, path: PathPoint[]): string {
  return path
    .map((point) => {
      const { x, y } = positionOf(scale, point)
      return `${round(x)},${round(y)}`
    })
    .join(' ')
}

function snowOutline(scale: Scale): string {
  const slopeXs: number[] = []
  for (let metresX = 0; metresX < scale.farX; metresX += SNOW_STEP) {
    slopeXs.push(metresX)
  }
  slopeXs.push(scale.farX)
  const edge = slopeXs.map((metresX) => {
    const { x, y } = slopePointAt(scale, metresX)
    return `${round(x)},${round(y)}`
  })
  const rightX = PROFILE.width + SNOW_MARGIN
  const floorY = PROFILE.height + SNOW_MARGIN
  const { y: lastY } = slopePointAt(scale, scale.farX)
  return [
    ...edge,
    `${rightX},${round(lastY)}`,
    `${rightX},${floorY}`,
    `${PROFILE.edgeX},${floorY}`,
  ].join(' ')
}

function round(value: number): number {
  return Math.round(value * STEPS_PER_UNIT) / STEPS_PER_UNIT
}
