import { describe, expect, test } from 'vitest'
import { PLAYER, type Player } from '../content/competition.ts'
import type { Rival } from '../content/rivals.ts'
import { aCompetition } from '../test/mothers/competitionMother.ts'
import { aPlayedJump } from '../test/mothers/jumpMother.ts'
import {
  addJumps,
  distancesOf,
  playersOf,
  SHORTEST_DISTANCE,
} from '../test/utils/competitionSteps.ts'
import { aRival } from '../test/mothers/jumperMother.ts'
import {
  addJump,
  findNextJump,
  isPlayerStillToJump,
  isRoundFinished,
  rankAthletes,
  rankEverybody,
  type Competition,
} from './competition.ts'

const SECOND_ROUND_LENGTH = 120
const TIED_INDEX = 1
const TIED_LENGTH = SHORTEST_DISTANCE + 2

function peopleOnly(count: number, roundCount = 2): Competition {
  return aCompetition({
    players: playersOf(count),
    rivalCount: 0,
    roundCount,
  })
}

function distancesWithTie(): number[] {
  return distancesOf(32).map((distance, index) =>
    index === TIED_INDEX ? TIED_LENGTH : distance,
  )
}

function jumpsIn({ jumps }: Competition, round: number): Competition['jumps'] {
  return jumps.filter((jump) => jump.round === round)
}

function finish(
  competition: Competition,
  distanceOf: (round: number, index: number) => number,
): Competition {
  let current = competition
  let next = findNextJump(current)
  while (next) {
    const index = jumpsIn(current, next.round).length
    current = addJump(current, aPlayedJump(distanceOf(next.round, index)))
    next = findNextJump(current)
  }
  return current
}

describe('only the best 30 advance', () => {
  test.each([
    {
      name: '31 people',
      players: 31,
      firstRound: distancesOf(31),
      expected: 30,
      worstJumps: 0,
    },
    {
      name: '30 people',
      players: 30,
      firstRound: distancesOf(30),
      expected: 30,
      worstJumps: 1,
    },
    {
      name: 'a shared place 30',
      players: 32,
      firstRound: distancesWithTie(),
      expected: 31,
      worstJumps: 0,
    },
  ])(
    '$name: $expected jumps in the next round',
    ({ players: count, firstRound, expected, worstJumps }) => {
      const afterFirst = addJumps(peopleOnly(count), firstRound)
      const finished = finish(afterFirst, () => SECOND_ROUND_LENGTH)
      const secondRound = jumpsIn(finished, 2)
      const worst = afterFirst.firstRoundOrder[0]

      expect(secondRound).toHaveLength(expected)
      expect(
        secondRound.filter(({ athlete }) => athlete.id === worst?.id),
      ).toHaveLength(worstJumps)
    },
  )
})

test('round 2 goes from the 30th place to the winner', () => {
  const afterFirst = addJumps(peopleOnly(31), distancesOf(31))
  const standings = rankAthletes(afterFirst)
  const finished = finish(afterFirst, () => SECOND_ROUND_LENGTH)
  const order = jumpsIn(finished, 2).map(({ athlete }) => athlete)

  expect(order[0]).toBe(standings[29]?.athlete)
  expect(order.at(-1)).toBe(standings[0]?.athlete)
})

test('a shorter round ends when its starters have jumped', () => {
  const afterFirst = addJumps(peopleOnly(31), distancesOf(31))
  const almost = addJumps(
    afterFirst,
    Array.from({ length: 29 }, () => SECOND_ROUND_LENGTH),
  )
  const done = addJump(almost, aPlayedJump(SECOND_ROUND_LENGTH))

  expect(isRoundFinished(almost)).toBe(false)
  expect(isRoundFinished(done)).toBe(true)
  expect(findNextJump(done)).toBeNull()
})

test('three rounds have 31, 30 and 30 jumps', () => {
  const afterFirst = addJumps(peopleOnly(31, 3), distancesOf(31))
  const finished = finish(afterFirst, () => SECOND_ROUND_LENGTH)

  expect(jumpsIn(finished, 1)).toHaveLength(31)
  expect(jumpsIn(finished, 2)).toHaveLength(30)
  expect(jumpsIn(finished, 3)).toHaveLength(30)
})

test('a person who dropped out is not still to jump', () => {
  const rivals = Array.from({ length: 30 }, (_, index) =>
    aRival({ id: `rival-${index}`, name: `Rival ${index}` }),
  )
  const order: (Player | Rival)[] = [PLAYER, ...rivals]
  const competition = aCompetition({
    players: [PLAYER],
    rivalCount: rivals.length,
    roundCount: 2,
    firstRoundOrder: order,
  })
  const afterFirst = addJumps(competition, distancesOf(31))

  expect(findNextJump(afterFirst)?.round).toBe(2)
  expect(isPlayerStillToJump(afterFirst)).toBe(false)
})

test('the final table keeps the dropped out athlete', () => {
  const afterFirst = addJumps(peopleOnly(31), distancesOf(31))
  const finished = finish(afterFirst, () => SECOND_ROUND_LENGTH)
  const rows = rankEverybody(finished)
  const worst = afterFirst.firstRoundOrder[0]

  expect(rows).toHaveLength(31)
  expect(rows.map(({ place }) => place)).toEqual(
    Array.from({ length: 31 }, (_, index) => index + 1),
  )
  expect(rows.at(-1)?.athlete).toBe(worst)
  expect(rows.at(-1)?.distances).toHaveLength(1)
})

test('in the second round the table shows the waiting ones', () => {
  const afterFirst = addJumps(peopleOnly(31), distancesOf(31))
  const oneJump = addJump(afterFirst, aPlayedJump(SECOND_ROUND_LENGTH))
  const rows = rankEverybody(oneJump)
  const waiting = rows.slice(1, 30)

  expect(rows).toHaveLength(31)
  expect(rows[0]?.place).toBe(1)
  expect(waiting).toHaveLength(29)
  expect(waiting.every(({ place }) => place === null)).toBe(true)
  expect(rows[30]?.place).toBe(31)
})

test('whoever drops out later comes first in the table', () => {
  const afterFirst = addJumps(peopleOnly(32, 3), distancesWithTie())
  const finished = finish(afterFirst, (round, index) =>
    round === 2 ? SHORTEST_DISTANCE + index : SECOND_ROUND_LENGTH,
  )
  const dropped = rankEverybody(finished).slice(-2)

  expect(dropped.map(({ place }) => place)).toEqual([31, 32])
  expect(dropped.map(({ distances }) => distances.length)).toEqual([2, 1])
})
