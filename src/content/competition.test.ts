import { expect, test } from 'vitest'
import { PLAYER } from './competition.ts'
import { RIVALS } from './rivals.ts'
import { JUMP_PARTS } from './rivalMistakes.ts'

test('everybody in the competition has another name', () => {
  const names = [PLAYER, ...RIVALS].map(({ name }) => name)

  expect(new Set(names).size).toBe(names.length)
})

test('everybody in the competition has another id', () => {
  const ids = [PLAYER, ...RIVALS].map(({ id }) => id)

  expect(new Set(ids).size).toBe(ids.length)
})

const CHANCES = RIVALS.flatMap(({ name, chances }) =>
  JUMP_PARTS.map((part) => ({ name, part, chances: chances[part] })),
)

test.each(CHANCES)(
  'the chances of $name for the $part add up to 100',
  ({ chances }) => {
    expect(chances.reduce((sum, chance) => sum + chance, 0)).toBe(100)
  },
)

test('nobody makes a perfect take-off in more than 40% of the jumps', () => {
  const perfectTakeOffs = RIVALS.map(({ chances }) => chances.takeOff[0])

  expect(Math.max(...perfectTakeOffs)).toBeLessThanOrEqual(40)
})
