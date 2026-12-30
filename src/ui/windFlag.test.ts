import { expect, test } from 'vitest'
import { STRONG_WIND } from '../content/wind.ts'
import { windSpeed } from '../simulation/wind.ts'
import { flagAngle, flagLength, isStrongWind, windKind } from './windFlag.ts'

test('a headwind blows the flag towards the player', () => {
  expect(flagAngle(2, 0)).toBe(180)
  expect(windKind(2, 0)).toBe('headwind')
})

test('a tailwind blows the flag up the screen, away from the player', () => {
  expect(flagAngle(-2, 0)).toBe(0)
  expect(windKind(-2, 0)).toBe('tailwind')
})

test('a gust to the right turns the flag to the right', () => {
  expect(flagAngle(0, 1)).toBe(90)
  expect(flagAngle(0, -1)).toBe(-90)
})

test('the flag grows with the wind and stops at its full length', () => {
  expect(flagLength(0.2, 0)).toBeLessThan(flagLength(0.5, 0))
  expect(flagLength(0.5, 0)).toBeLessThan(flagLength(1, 0))
  expect(flagLength(1, 0)).toBeLessThan(flagLength(1, 1))
  expect(flagLength(30, 0)).toBe(1)
})

test('the flag still grows up to the strongest gust', () => {
  const { headwind, gustStrength } = STRONG_WIND
  const strongestGust = headwind + gustStrength

  expect(flagLength(strongestGust - 0.5, 0)).toBeLessThan(
    flagLength(strongestGust, 0),
  )
})

test('a calm shows no flag, so it points nowhere', () => {
  expect(windKind(0, 0)).toBe('calm')
  expect(flagLength(0, 0)).toBe(0)
  expect(windKind(0.1, -0.1)).toBe('calm')
  expect(flagLength(0.1, -0.1)).toBe(0)
})

test('the name and the speed describe the same wind as the flag', () => {
  expect(windKind(1.4, 0.5)).toBe('headwind')
  expect(windKind(-1.4, 0.5)).toBe('tailwind')
  expect(windKind(0.5, -1.4)).toBe('fromRight')
  expect(windKind(0.5, 1.4)).toBe('fromLeft')
  expect(windSpeed(3, -4)).toBe(5)
})

test('a small change of the wind changes the shown speed only a little', () => {
  const change = windSpeed(0.212, 1.214) - windSpeed(0.179, 1.202)

  expect(Math.abs(change)).toBeLessThan(0.05)
})

test('a wind of 2 m/s counts as strong in any direction', () => {
  expect(isStrongWind(2, 0)).toBe(true)
  expect(isStrongWind(-2, 0)).toBe(true)
  expect(isStrongWind(0, 2)).toBe(true)
  expect(isStrongWind(1.9, 0)).toBe(false)
  expect(isStrongWind(1.5, 1.5)).toBe(true)
  expect(isStrongWind(0, 0)).toBe(false)
})
