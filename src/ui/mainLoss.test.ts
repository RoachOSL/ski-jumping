import { expect, test } from 'vitest'
import type { JumpExplanation } from '../simulation/explainJump.ts'
import { chooseTip, findMainLoss, JUMP_PARTS } from './mainLoss.ts'

const NO_LOSS: JumpExplanation['metres'] = {
  inrun: 0,
  takeOff: 0,
  flight: 0,
  landing: 0,
  wind: 0,
}

test('the part with the biggest loss is returned', () => {
  expect(
    findMainLoss({
      ...NO_LOSS,
      inrun: -2,
      takeOff: -5,
      flight: -3,
      landing: -1,
    }),
  ).toBe('takeOff')
})

test('a part is returned when it alone lost 4 m', () => {
  for (const part of JUMP_PARTS) {
    expect(findMainLoss({ ...NO_LOSS, [part]: -4 })).toBe(part)
  }
})

test('the wind is ignored because the player cannot change it', () => {
  expect(findMainLoss({ ...NO_LOSS, flight: -2, wind: -9 })).toBe('flight')
  expect(findMainLoss({ ...NO_LOSS, wind: -9 })).toBeNull()
})

test('a loss smaller than 1 m does not count', () => {
  expect(findMainLoss({ ...NO_LOSS, flight: -0.9 })).toBeNull()
})

test('a loss of exactly 1 m counts', () => {
  expect(findMainLoss({ ...NO_LOSS, flight: -1 })).toBe('flight')
})

test('a gain is not a loss', () => {
  expect(findMainLoss({ ...NO_LOSS, takeOff: 6, landing: -2 })).toBe('landing')
  expect(findMainLoss({ ...NO_LOSS, takeOff: 6 })).toBeNull()
})

test('in a tie the earlier part of the jump wins', () => {
  expect(findMainLoss({ ...NO_LOSS, takeOff: -3, landing: -3 })).toBe('takeOff')
  expect(findMainLoss({ ...NO_LOSS, inrun: -3, flight: -3 })).toBe('inrun')
})

test('a landed jump gets the tip for its main loss', () => {
  const metres = { ...NO_LOSS, takeOff: -5 }
  expect(chooseTip(metres, 'telemark')).toBe('takeOff')
  expect(chooseTip(metres, 'touch')).toBe('takeOff')
})

test('only a clean landing without a loss is praised', () => {
  expect(chooseTip(NO_LOSS, 'telemark')).toBe('none')
  expect(chooseTip(NO_LOSS, 'two-feet')).toBe('none')
  expect(chooseTip(NO_LOSS, 'touch')).toBe('touch')
})

test('a fall gets no tip', () => {
  expect(chooseTip({ ...NO_LOSS, takeOff: -5 }, 'fall')).toBeNull()
  expect(chooseTip(NO_LOSS, 'fall')).toBeNull()
})
