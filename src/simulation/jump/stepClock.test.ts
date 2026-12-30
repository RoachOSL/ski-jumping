import { expect, test } from 'vitest'
import { STEP } from './jump.ts'
import { createStepClock } from './stepClock.ts'

function stepEndsAt(framesPerSecond: number): number[] {
  const clock = createStepClock()
  const ends: number[] = []
  for (let frame = 0; frame <= framesPerSecond; frame++) {
    const now = (frame * 1000) / framesPerSecond
    clock.passTime(now, 1)
    clock.runSteps(now, (stepEnd) => ends.push(stepEnd))
  }
  return ends.slice(0, 1 / STEP - 1)
}

test.each([15, 30, 60, 144])(
  'at %i frames a second every step ends at the same moment',
  (framesPerSecond) => {
    stepEndsAt(framesPerSecond).forEach((stepEnd, index) => {
      expect(stepEnd).toBeCloseTo((index + 1) * STEP * 1000, 6)
    })
  },
)

test('after a long stop only the last moments are caught up', () => {
  const clock = createStepClock()
  const ends: number[] = []
  clock.passTime(0, 1)
  expect(clock.passTime(5000, 1)).toBe(0.25)
  clock.runSteps(5000, (stepEnd) => ends.push(stepEnd))

  expect(ends[0]).toBeGreaterThan(4750)
  expect(ends.at(-1)).toBeGreaterThan(4990)
})

test('at four times the speed four times as many steps are made', () => {
  const [stepCount, fastStepCount] = [1, 4].map((speed) => {
    const clock = createStepClock()
    let steps = 0
    clock.passTime(0, speed)
    clock.passTime(100, speed)
    clock.runSteps(100, () => steps++)
    return steps
  })

  expect(stepCount).toBeGreaterThan(0)
  expect(fastStepCount).toBe(4 * (stepCount ?? 0))
})
