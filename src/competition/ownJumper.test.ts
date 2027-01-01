import { expect, test } from 'vitest'
import { readOwnJumper } from './ownJumper.ts'
import { anOwnJumper } from '../test/mothers/jumperMother.ts'

test.each([
  { name: 'the smallest', number: 1, expected: 1 },
  { name: 'the largest', number: 99, expected: 99 },
  { name: 'zero', number: 0, expected: 1 },
  { name: 'too large', number: 100, expected: 1 },
  { name: 'a fraction', number: 7.5, expected: 1 },
  { name: 'a text', number: '7', expected: 1 },
])('$name is read as $expected', ({ number, expected }) => {
  expect(readOwnJumper({ ...anOwnJumper(), number }).number).toBe(expected)
})

test('a wrong number keeps the names and the country', () => {
  const ownJumper = anOwnJumper()

  expect(readOwnJumper({ ...ownJumper, number: 500 })).toEqual({
    ...ownJumper,
    number: 1,
  })
})
