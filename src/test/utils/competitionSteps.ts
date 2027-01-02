import { addJump, type Competition } from '../../competition/competition.ts'
import {
  athleteOf,
  DEFAULT_JUMPER,
  type Player,
} from '../../content/competition.ts'
import { aPlayedJump } from '../mothers/jumpMother.ts'

export const SHORTEST_DISTANCE = 100

export function distancesOf(count: number): number[] {
  return Array.from({ length: count }, (_, index) => SHORTEST_DISTANCE + index)
}

export function addJumps(
  competition: Competition,
  distances: number[],
): Competition {
  return distances.reduce(
    (current, distance) => addJump(current, aPlayedJump(distance)),
    competition,
  )
}

export function playersOf(count: number): Player[] {
  return Array.from({ length: count }, (_, index) =>
    athleteOf(
      {
        firstName: 'Player',
        lastName: `${index + 1}`,
        country: DEFAULT_JUMPER.country,
        number: index + 1,
      },
      index,
    ),
  )
}
