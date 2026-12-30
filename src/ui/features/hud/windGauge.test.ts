import { expect, test } from 'vitest'
import { STRONGEST_WIND, windSpeed } from '@/simulation/wind/wind.ts'
import {
  needleAngle,
  needleHalfWidth,
  needleLength,
  isStrongWind,
  windKind,
} from './windGauge.ts'

test.each([
  {
    wind: 'a headwind',
    headwind: 2,
    sidewind: 0,
    direction: 'towards the player',
    angle: 180,
  },
  {
    wind: 'a tailwind',
    headwind: -2,
    sidewind: 0,
    direction: 'up the screen',
    angle: 0,
  },
  {
    wind: 'a gust to the right',
    headwind: 0,
    sidewind: 1,
    direction: 'to the right',
    angle: 90,
  },
  {
    wind: 'a gust to the left',
    headwind: 0,
    sidewind: -1,
    direction: 'to the left',
    angle: -90,
  },
])('$wind turns the needle $direction', ({ headwind, sidewind, angle }) => {
  expect(needleAngle(headwind, sidewind)).toBe(angle)
})

test('the needle grows with the wind and stops at its full length', () => {
  expect(needleLength(0.2, 0)).toBeLessThan(needleLength(0.5, 0))
  expect(needleLength(0.5, 0)).toBeLessThan(needleLength(1, 0))
  expect(needleLength(1, 0)).toBeLessThan(needleLength(1, 1))
  expect(needleLength(30, 0)).toBe(1)
})

test('the needle still grows up to the strongest gust', () => {
  expect(needleLength(STRONGEST_WIND - 0.5, 0)).toBeLessThan(
    needleLength(STRONGEST_WIND, 0),
  )
})

test.each([
  { name: 'no wind', headwind: 0, sidewind: 0 },
  { name: 'a wind too weak to feel', headwind: 0.1, sidewind: -0.1 },
])('$name is a calm without a needle', ({ headwind, sidewind }) => {
  expect(windKind(headwind, sidewind)).toBe('calm')
  expect(needleLength(headwind, sidewind)).toBe(0)
})

test.each([
  { headwind: 2, sidewind: 0, kind: 'headwind' },
  { headwind: -2, sidewind: 0, kind: 'tailwind' },
  { headwind: 1.4, sidewind: 0.5, kind: 'headwind' },
  { headwind: -1.4, sidewind: 0.5, kind: 'tailwind' },
  { headwind: 0.5, sidewind: -1.4, kind: 'fromRight' },
  { headwind: 0.5, sidewind: 1.4, kind: 'fromLeft' },
])(
  'a headwind of $headwind and a side wind of $sidewind are called $kind',
  ({ headwind, sidewind, kind }) => {
    expect(windKind(headwind, sidewind)).toBe(kind)
  },
)

test('the needle of a strong wind is at least twice as thick', () => {
  expect(needleHalfWidth(0, 2)).toBeGreaterThanOrEqual(
    2 * needleHalfWidth(1.9, 0),
  )
})

test('the speed joins the headwind and the side wind', () => {
  expect(windSpeed(3, -4)).toBe(5)
})

test.each([
  { name: 'a headwind of 2 m/s', headwind: 2, sidewind: 0, isStrong: true },
  { name: 'a tailwind of 2 m/s', headwind: -2, sidewind: 0, isStrong: true },
  { name: 'a side wind of 2 m/s', headwind: 0, sidewind: 2, isStrong: true },
  {
    name: 'a slanting wind above 2 m/s',
    headwind: 1.5,
    sidewind: 1.5,
    isStrong: true,
  },
  {
    name: 'a wind just below 2 m/s',
    headwind: 1.9,
    sidewind: 0,
    isStrong: false,
  },
  { name: 'no wind', headwind: 0, sidewind: 0, isStrong: false },
])('$name counts as strong: $isStrong', ({ headwind, sidewind, isStrong }) => {
  expect(isStrongWind(headwind, sidewind)).toBe(isStrong)
})
