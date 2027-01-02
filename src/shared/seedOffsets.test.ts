import { expect, test } from 'vitest'
import { SEED_OFFSETS } from './seedOffsets.ts'

test('no two random streams share a seed offset', () => {
  const offsets = Object.values(SEED_OFFSETS)
  expect(new Set(offsets).size).toBe(offsets.length)
})
