import { expect, test } from 'vitest'
import { athleteOf } from '@/content/competition.ts'
import {
  addToCurrentList,
  currentListOf,
  type CurrentJump,
  type JumpLists,
} from './useBestJumps.ts'

const ANNA = { firstName: 'Anna', lastName: 'Lis', country: 'POL' } as const
const JAN = { firstName: 'Jan', lastName: 'Lis', country: 'POL' } as const

const ANNA_JUMPS: CurrentJump = {
  windId: 'none',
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
    next: { windId: 'none', mode: 'training' } as const,
    isRecord: true,
  },
])('$name', ({ next, isRecord }) => {
  const lists = land(AFTER_ANNA, next, 110)

  expect(currentListOf(lists).isRecord).toBe(isRecord)
})
