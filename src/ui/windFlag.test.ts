import { expect, test } from 'vitest'
import { flagAngle, flagLength, shownWindSpeed, windKind } from './windFlag.ts'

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
  expect(flagLength(0, 0)).toBeLessThan(flagLength(1, 0))
  expect(flagLength(1, 0)).toBeLessThan(flagLength(1, 1))
  expect(flagLength(30, 0)).toBe(1)
})

test('a very weak wind counts as calm', () => {
  expect(windKind(0, 0)).toBe('calm')
  expect(windKind(0.1, -0.1)).toBe('calm')
})

test('the wind along the hill is named first, because it changes the length', () => {
  expect(windKind(0.5, 1.4)).toBe('headwind')
  expect(shownWindSpeed(0.5, 1.4)).toBe(0.5)
  expect(windKind(0.1, -1.4)).toBe('side')
  expect(shownWindSpeed(0.1, -1.4)).toBe(1.4)
})
