import { expect, test } from 'vitest'
import { scoringRulesFor } from './hillScoring.ts'

test.each([
  { kPoint: 20, pointsPerMetre: 4.8 },
  { kPoint: 25, pointsPerMetre: 4.4 },
  { kPoint: 34, pointsPerMetre: 4 },
  { kPoint: 35, pointsPerMetre: 3.6 },
  { kPoint: 49, pointsPerMetre: 3.2 },
  { kPoint: 50, pointsPerMetre: 2.8 },
  { kPoint: 69, pointsPerMetre: 2.4 },
  { kPoint: 70, pointsPerMetre: 2.2 },
  { kPoint: 99, pointsPerMetre: 2 },
  { kPoint: 100, pointsPerMetre: 1.8 },
  { kPoint: 134, pointsPerMetre: 1.8 },
  { kPoint: 135, pointsPerMetre: 1.6 },
  { kPoint: 164, pointsPerMetre: 1.6 },
])(
  'a metre is worth $pointsPerMetre points on a K $kPoint hill',
  ({ kPoint, pointsPerMetre }) => {
    expect(scoringRulesFor(kPoint)).toMatchObject({
      kPointPoints: 60,
      pointsPerMetre,
    })
  },
)

test('a flying hill gives 120 points at the K point and 1.2 for a metre', () => {
  expect(scoringRulesFor(180)).toMatchObject({
    kPointPoints: 120,
    pointsPerMetre: 1.2,
  })
})

test.each([19, 165, 179])(
  'a K %d hill is rejected, because the rules give it no points',
  (kPoint) => {
    expect(() => scoringRulesFor(kPoint)).toThrow(`K ${kPoint}`)
  },
)
