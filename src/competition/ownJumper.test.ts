import { expect, test } from 'vitest'
import { readOwnJumper, replaceJumper } from './ownJumper.ts'
import {
  aJumper,
  anotherJumper,
  anOwnJumper,
} from '../test/mothers/jumperMother.ts'

const OWN = aJumper()
const FRIEND = anotherJumper()
const CHANGED = aJumper({ firstName: 'Ewa' })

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

test.each([
  {
    name: 'the own jumper in the first place is replaced',
    jumpers: [OWN, FRIEND],
    expected: [CHANGED, FRIEND],
  },
  {
    name: 'the own jumper in a later place is replaced there',
    jumpers: [FRIEND, OWN],
    expected: [FRIEND, CHANGED],
  },
  {
    name: 'a list without the own jumper stays as it is',
    jumpers: [FRIEND],
    expected: [FRIEND],
  },
  {
    name: 'only the first of two namesakes is replaced',
    jumpers: [OWN, OWN],
    expected: [CHANGED, OWN],
  },
])('$name', ({ jumpers, expected }) => {
  expect(replaceJumper(jumpers, OWN, CHANGED)).toEqual(expected)
})
