import { expect, test } from 'vitest'
import { athleteOf } from '@/content/competition.ts'
import {
  addToCurrentList,
  copyJumpsToNewName,
  currentListOf,
  type CurrentJump,
  type JumpLists,
} from './useBestJumps.ts'

const ANNA = {
  firstName: 'Anna',
  lastName: 'Lis',
  country: 'POL',
  number: 1,
} as const
const JAN = {
  firstName: 'Jan',
  lastName: 'Lis',
  country: 'POL',
  number: 1,
} as const

const ANNA_JUMPS: CurrentJump = {
  mode: 'competition',
  player: athleteOf(ANNA, 0),
}

const AFTER_ANNA = land({ current: ANNA_JUMPS, byKey: {} }, ANNA_JUMPS, 120)

function land(
  lists: JumpLists,
  current: CurrentJump,
  distance: number,
): JumpLists {
  return addToCurrentList(
    { ...lists, current },
    { distance, points: 100, landingStyle: 'telemark' },
    true,
  )
}

test.each([
  {
    name: 'a shorter first jump of another person is their record',
    next: { ...ANNA_JUMPS, player: athleteOf(JAN, 1) },
    isRecord: true,
  },
  {
    name: 'a shorter jump of the same person is not a record',
    next: ANNA_JUMPS,
    isRecord: false,
  },
  {
    name: 'a person keeps the record at another place on the list of people',
    next: { ...ANNA_JUMPS, player: athleteOf(ANNA, 1) },
    isRecord: false,
  },
  {
    name: 'a new person at the same place on the list starts without a record',
    next: { ...ANNA_JUMPS, player: athleteOf(JAN, 0) },
    isRecord: true,
  },
  {
    name: 'a training jump does not compete with a competition jump',
    next: { mode: 'training' } as const,
    isRecord: true,
  },
])('$name', ({ next, isRecord }) => {
  const lists = land(AFTER_ANNA, next, 110)

  expect(currentListOf(lists).isRecord).toBe(isRecord)
})

test('a person who changes the name keeps the record of the competition', () => {
  const renamed = copyJumpsToNewName(
    AFTER_ANNA,
    athleteOf(ANNA, 0),
    athleteOf(JAN, 0),
  )
  const next = { ...ANNA_JUMPS, player: athleteOf(JAN, 0) }

  expect(currentListOf({ ...renamed, current: next }).longest).toBe(120)
})

test('a competition still running under the old name keeps its record', () => {
  const renamed = copyJumpsToNewName(
    AFTER_ANNA,
    athleteOf(ANNA, 0),
    athleteOf(JAN, 0),
  )

  expect(currentListOf(renamed).longest).toBe(120)
})

test('a change of the name before the first competition adds no jumps', () => {
  const noJumps: JumpLists = { current: ANNA_JUMPS, byKey: {} }

  const renamed = copyJumpsToNewName(
    noJumps,
    athleteOf(ANNA, 0),
    athleteOf(JAN, 0),
  )

  expect(renamed).toBe(noJumps)
})

test.each([
  { name: 'a longer', distance: 130, longest: 130 },
  { name: 'a shorter', distance: 110, longest: 120 },
])('$name record under the new name leaves $longest m', (data) => {
  const jan = { ...ANNA_JUMPS, player: athleteOf(JAN, 0) }
  const lists = land(AFTER_ANNA, jan, data.distance)

  const renamed = copyJumpsToNewName(lists, athleteOf(ANNA, 0), jan.player)

  expect(currentListOf(renamed).longest).toBe(data.longest)
})
