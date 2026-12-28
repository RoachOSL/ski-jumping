import { expect, test } from 'vitest'
import { updateLongestJump } from './longestJump.ts'

const longest = { distance: 120, isNew: true }

test('the first safe jump is the longest', () => {
  const none = { distance: null, isNew: false }

  expect(
    updateLongestJump(none, { distance: 90, landingStyle: 'touch' }),
  ).toEqual({ distance: 90, isNew: true })
})

test('only a longer jump is a new longest one', () => {
  expect(
    updateLongestJump(longest, { distance: 120.5, landingStyle: 'telemark' }),
  ).toEqual({ distance: 120.5, isNew: true })
  expect(
    updateLongestJump(longest, { distance: 120, landingStyle: 'telemark' }),
  ).toEqual({ distance: 120, isNew: false })
})

test('a fall does not count', () => {
  expect(
    updateLongestJump(longest, { distance: 140, landingStyle: 'fall' }),
  ).toEqual({ distance: 120, isNew: false })
})

test('a jump with custom tuning keeps the previous record', () => {
  expect(
    updateLongestJump(
      longest,
      { distance: 140, landingStyle: 'telemark' },
      false,
    ),
  ).toEqual({ distance: 120, isNew: false })
})
