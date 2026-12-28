import { vectorLength } from './exactMath.ts'

export type Point = { x: number; y: number }

export type TrackSample = {
  x: number
  y: number
  slope: number
  curvature: number
}

export type Track = {
  startX: number
  endX: number
  length: number
  heightAt: (x: number) => number
  slopeAt: (x: number) => number
  lengthAt: (x: number) => number
  sampleAtLength: (length: number, target: TrackSample) => TrackSample
}

const SPACING = 0.1

export function createTrack(points: Point[]): Track {
  const heights = heightsAtEqualSpacing(points)
  const startX = firstOf(points).x
  const endX = startX + (heights.length - 1) * SPACING
  const slopes = differentiate(heights)
  const secondDerivatives = differentiate(slopes)
  const lengths = measureLengths(heights)
  function interpolate(values: number[], x: number): number {
    const position = Math.min(
      heights.length - 1,
      Math.max(0, (x - startX) / SPACING),
    )
    const index = Math.min(heights.length - 2, Math.floor(position))
    const lower = valueAt(values, index)
    return lower + (valueAt(values, index + 1) - lower) * (position - index)
  }

  function sampleAtLength(length: number, target: TrackSample): TrackSample {
    const x = startX + SPACING * findPosition(lengths, length)
    const slope = interpolate(slopes, x)
    const stretch = vectorLength(1, slope)
    target.x = x
    target.y = interpolate(heights, x)
    target.slope = slope
    target.curvature =
      interpolate(secondDerivatives, x) / (stretch * stretch * stretch)
    return target
  }

  return {
    startX,
    endX,
    length: valueAt(lengths, lengths.length - 1),
    heightAt: (x) => interpolate(heights, x),
    slopeAt: (x) => interpolate(slopes, x),
    lengthAt: (x) => interpolate(lengths, x),
    sampleAtLength,
  }
}

function heightsAtEqualSpacing(points: Point[]): number[] {
  const startX = firstOf(points).x
  const count = Math.round((lastOf(points).x - startX) / SPACING) + 1
  const heights: number[] = []
  let segment = 0
  for (let index = 0; index < count; index++) {
    const x = startX + index * SPACING
    while (segment < points.length - 2 && pointAt(points, segment + 1).x < x) {
      segment++
    }
    const from = pointAt(points, segment)
    const to = pointAt(points, segment + 1)
    heights.push(from.y + ((to.y - from.y) * (x - from.x)) / (to.x - from.x))
  }
  return heights
}

function measureLengths(heights: number[]): number[] {
  const lengths = [0]
  for (let index = 1; index < heights.length; index++) {
    const rise = valueAt(heights, index) - valueAt(heights, index - 1)
    lengths.push(valueAt(lengths, index - 1) + vectorLength(SPACING, rise))
  }
  return lengths
}

function differentiate(values: number[]): number[] {
  return values.map((_, index) => {
    const before = Math.max(0, index - 1)
    const after = Math.min(values.length - 1, index + 1)
    return (
      (valueAt(values, after) - valueAt(values, before)) /
      ((after - before) * SPACING)
    )
  })
}

function findPosition(lengths: number[], length: number): number {
  let low = 0
  let high = lengths.length - 1
  while (high - low > 1) {
    const middle = (low + high) >> 1
    if (valueAt(lengths, middle) <= length) {
      low = middle
    } else {
      high = middle
    }
  }
  const lower = valueAt(lengths, low)
  const share = (length - lower) / (valueAt(lengths, high) - lower)
  return low + Math.min(1, Math.max(0, share))
}

function firstOf(points: Point[]): Point {
  return pointAt(points, 0)
}

function lastOf(points: Point[]): Point {
  return pointAt(points, points.length - 1)
}

function pointAt(points: Point[], index: number): Point {
  const point = points[index]
  if (!point) {
    throw new RangeError(`No track point at ${index}`)
  }
  return point
}

function valueAt(values: number[], index: number): number {
  const value = values[index]
  if (value === undefined) {
    throw new RangeError(`No track value at ${index}`)
  }
  return value
}
