import { expect, test } from 'vitest'
import { PLAYER, RIVALS } from './competition.ts'

test('everybody in the competition has another name', () => {
  const names = [PLAYER, ...RIVALS].map(({ name }) => name)

  expect(new Set(names).size).toBe(names.length)
})

test('everybody in the competition has another id', () => {
  const ids = [PLAYER, ...RIVALS].map(({ id }) => id)

  expect(new Set(ids).size).toBe(ids.length)
})

test.each(RIVALS)('the level of $name is between 0 and 1', ({ level }) => {
  expect(level).toBeGreaterThanOrEqual(0)
  expect(level).toBeLessThanOrEqual(1)
})
