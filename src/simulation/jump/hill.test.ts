import { describe, expect, test } from 'vitest'
import { LARGE_HILL } from '../../content/hill.ts'
import { createHill, findNormProblems } from './hill.ts'

const hill = createHill(LARGE_HILL)

describe('hill', () => {
  test('has the K point at 120 m and the hill size at 133 m', () => {
    const kPointX = 120 / Math.hypot(1, LARGE_HILL.heightToLength)

    expect(hill.distanceAt(kPointX)).toBeCloseTo(120, 6)
    expect(hill.landing.heightAt(kPointX)).toBeCloseTo(
      -LARGE_HILL.heightToLength * kPointX,
      1,
    )
    expect(hill.hillSize).toBeCloseTo(133.3, 1)
  })

  test('finds the place that belongs to a distance', () => {
    for (const distance of [40, 95, 120, 145]) {
      expect(hill.distanceAt(hill.xAtDistance(distance))).toBeCloseTo(
        distance,
        6,
      )
    }
  })

  test('ends the inrun at the edge with the angle of the table', () => {
    expect(hill.inrun.endX).toBeCloseTo(0, 1)
    expect(hill.inrun.heightAt(0)).toBeCloseTo(0, 1)
    expect(hill.inrun.slopeAt(-3)).toBeCloseTo(-Math.tan(hill.tableAngle), 3)
    expect(hill.inrun.length).toBeCloseTo(LARGE_HILL.inrunLength, 0)
  })

  test.each(['inrun', 'landing'] as const)('has no kink on the %s', (part) => {
    const track = hill[part]
    for (let x = track.startX; x < track.endX - 0.5; x += 0.25) {
      expect(Math.abs(track.slopeAt(x + 0.25) - track.slopeAt(x))).toBeLessThan(
        0.01,
      )
    }
  })

  test('is steepest in front of the K point, at most 37 degrees', () => {
    let steepest = 0
    for (let x = 0; x < hill.landing.endX; x += 0.5) {
      steepest = Math.max(steepest, -hill.landing.slopeAt(x))
    }
    expect((Math.atan(steepest) * 180) / Math.PI).toBeLessThanOrEqual(37.01)
    expect((Math.atan(steepest) * 180) / Math.PI).toBeGreaterThan(36)
  })

  test('refuses a hill outside the norm', () => {
    expect(findNormProblems(LARGE_HILL)).toEqual([])
    expect(() => createHill({ ...LARGE_HILL, inrunAngleDegrees: 39 })).toThrow(
      'inrunAngleDegrees',
    )
    expect(
      findNormProblems({ ...LARGE_HILL, heightToLength: 0.7 }),
    ).toHaveLength(1)
  })
})
