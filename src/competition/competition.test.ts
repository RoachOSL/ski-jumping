import { describe, expect, test } from 'vitest'
import { PLAYER, RIVALS, type Athlete } from '../content/competition.ts'
import { TUNING } from '../content/tuning.ts'
import { explainJump } from '../simulation/jump/explainJump.ts'
import {
  createCommandReader,
  createRecordedJump,
} from '../simulation/jump/recordedJump.ts'
import { createStepClock } from '../simulation/jump/stepClock.ts'
import { CALM } from '../content/wind.ts'
import { TEST_PLAYERS } from '../simulation/jump/testPlayers.ts'
import {
  addJump,
  createCompetition,
  findNextJump,
  isPlayerStillToJump,
  isRivalFollowedByRival,
  isRoundFinished,
  placeOfLastJump,
  playRivals,
  pointsToLead,
  rankAthletes,
  recordRivalJump,
  type Competition,
  type PlayedJump,
  type RecordedRivalJump,
} from './competition.ts'
import { playCompetition } from './competitionBalance.ts'

const ATHLETE_COUNT = RIVALS.length + 1

function jumpOf(distance: number, windStart = 0): PlayedJump {
  return {
    seed: 1,
    windStart,
    result: { distance, landingStyle: 'telemark' },
    position: null,
    balance: null,
    flightWind: [{ distance, headwind: 0 }],
  }
}

function addJumps(competition: Competition, distances: number[]): Competition {
  return distances.reduce(
    (current, distance) => addJump(current, jumpOf(distance)),
    competition,
  )
}

const namesOf = (rows: { athlete: { name: string } }[]) =>
  rows.map(({ athlete }) => athlete.name)

const FIRST_ROUND = Array.from(
  { length: ATHLETE_COUNT },
  (_, index) => 100 + index,
)

describe('the order of the starts', () => {
  test('everybody jumps once in the first round', () => {
    const { firstRoundOrder } = createCompetition(1)

    expect(firstRoundOrder.map(({ name }) => name).sort()).toEqual(
      [PLAYER, ...RIVALS].map(({ name }) => name).sort(),
    )
  })

  test('another competition has another order', () => {
    const [order, otherOrder] = [1, 2].map(
      (seed) => createCompetition(seed).firstRoundOrder,
    )

    expect(order).not.toEqual(otherOrder)
  })

  test('the second round goes from the last place to the first', () => {
    const afterFirstRound = addJumps(createCompetition(1), FIRST_ROUND)
    const finished = addJumps(afterFirstRound, FIRST_ROUND)

    expect(namesOf(finished.jumps.slice(ATHLETE_COUNT))).toEqual(
      namesOf(rankAthletes(afterFirstRound)).reverse(),
    )
  })

  test('nobody jumps after the second round', () => {
    const finished = addJumps(createCompetition(1), [
      ...FIRST_ROUND,
      ...FIRST_ROUND,
    ])

    expect(findNextJump(finished)).toBeNull()
    expect(() => addJump(finished, jumpOf(120))).toThrow('already finished')
  })
})

describe('a rival followed by a rival', () => {
  const [rival, otherRival] = RIVALS

  test.each([
    { order: [rival, otherRival, PLAYER], expected: true, next: 'a rival' },
    { order: [rival, PLAYER, otherRival], expected: false, next: 'the player' },
    { order: [rival], expected: false, next: 'the end of the round' },
  ])('after a rival comes $next', ({ order, expected }) => {
    const competition = {
      ...createCompetition(1),
      firstRoundOrder: order.filter((athlete) => athlete !== undefined),
    }

    expect(isRivalFollowedByRival(competition)).toBe(expected)
  })

  test('the jump of the player does not count as a jump of a rival', () => {
    const competition = {
      ...createCompetition(1),
      firstRoundOrder: [PLAYER, ...RIVALS],
    }

    expect(isRivalFollowedByRival(competition)).toBe(false)
  })
})

describe('the ranking', () => {
  test('a longer jump takes a better place', () => {
    const competition = addJumps(createCompetition(1), [110, 130, 120])

    expect(
      rankAthletes(competition).map(({ place, distances }) => ({
        place,
        distances,
      })),
    ).toEqual([
      { place: 1, distances: [130] },
      { place: 2, distances: [120] },
      { place: 3, distances: [110] },
    ])
  })

  test('equal points share a place', () => {
    const competition = addJumps(createCompetition(1), [120, 130, 120])

    expect(rankAthletes(competition).map(({ place }) => place)).toEqual([
      1, 2, 2,
    ])
  })

  test('the second round adds the points of both jumps', () => {
    const afterFirstRound = addJumps(createCompetition(1), FIRST_ROUND)
    const [firstJump] = rankAthletes(afterFirstRound).slice(-1)
    const competition = addJumps(afterFirstRound, [130])
    const [standing] = rankAthletes(competition)

    expect(standing?.athlete).toEqual(firstJump?.athlete)
    expect(standing?.distances).toEqual([100, 130])
    expect(standing?.points).toBeCloseTo(
      (firstJump?.points ?? 0) + (competition.jumps.at(-1)?.points ?? 0),
      6,
    )
  })

  test('the second round ranks only those who have jumped in it', () => {
    const competition = addJumps(createCompetition(1), [
      ...FIRST_ROUND,
      130,
      120,
    ])

    expect(rankAthletes(competition)).toHaveLength(2)
  })
})

test('the last jump has its place among those who have already jumped', () => {
  const competition = addJumps(createCompetition(1), [110, 130, 120])

  expect(placeOfLastJump(competition)).toBe(2)
})

describe('the end of a round', () => {
  test.each([
    { jumps: 0, isFinished: false },
    { jumps: ATHLETE_COUNT - 1, isFinished: false },
    { jumps: ATHLETE_COUNT, isFinished: true },
    { jumps: ATHLETE_COUNT + 1, isFinished: false },
    { jumps: 2 * ATHLETE_COUNT, isFinished: true },
  ])('after $jumps jumps: $isFinished', ({ jumps, isFinished }) => {
    const competition = addJumps(
      createCompetition(1),
      Array.from({ length: jumps }, () => 120),
    )

    expect(isRoundFinished(competition)).toBe(isFinished)
  })
})

describe('the player still has a jump in the round', () => {
  const OWN_INDEX = createCompetition(1).firstRoundOrder.indexOf(PLAYER)

  test.each([
    { moment: 'before their jump', jumps: OWN_INDEX, isStillToJump: true },
    { moment: 'after their jump', jumps: OWN_INDEX + 1, isStillToJump: false },
    {
      moment: 'when the next round begins',
      jumps: ATHLETE_COUNT,
      isStillToJump: true,
    },
    {
      moment: 'when everything is finished',
      jumps: 2 * ATHLETE_COUNT,
      isStillToJump: false,
    },
  ])('$moment: $isStillToJump', ({ jumps, isStillToJump }) => {
    const competition = addJumps(
      createCompetition(1),
      Array.from({ length: jumps }, () => 120),
    )

    expect(isPlayerStillToJump(competition)).toBe(isStillToJump)
  })
})

describe('the points that the player needs to lead', () => {
  const rival: Athlete = { name: 'Rival', country: PLAYER.country }
  const jumpWith = (athlete: Athlete, round: number, points: number) => ({
    athlete,
    round,
    distance: 120,
    points,
    windStart: 0,
  })

  test('in the first round they are the points of the leader', () => {
    const jumps = [jumpWith(rival, 1, 120.4)]

    expect(pointsToLead({ ...createCompetition(1), jumps })).toBe(120.4)
  })

  test('in the second round the first jump of the player counts', () => {
    const jumps = [
      jumpWith(PLAYER, 1, 100),
      jumpWith(rival, 1, 120),
      jumpWith(rival, 2, 96.7),
    ]

    expect(pointsToLead({ ...createCompetition(1), jumps })).toBe(116.7)
  })
})

describe('the jumps of the rivals', () => {
  const SEEDS = [1, 2, 3, 4, 5]

  test.each(SEEDS)('they stop when the player is next, seed %i', (seed) => {
    const competition = playRivals(createCompetition(seed), 1, TUNING)

    expect(findNextJump(competition)?.athlete).toBe(PLAYER)
  })

  test('they do not start the next round', () => {
    const beforePlayer = playRivals(createCompetition(1), 1, TUNING)
    const competition = playRivals(
      addJump(beforePlayer, jumpOf(120)),
      1,
      TUNING,
    )

    expect(competition.jumps).toHaveLength(ATHLETE_COUNT)
  })

  test('they jump with the given settings of the physics', () => {
    const heavierAir = { ...TUNING, airDensity: 2 * TUNING.airDensity }
    const [distances, otherDistances] = [TUNING, heavierAir].map((tuning) =>
      playRivals(createCompetition(1), 1, tuning).jumps.map(
        ({ distance }) => distance,
      ),
    )

    expect(distances).not.toHaveLength(0)
    expect(distances).not.toEqual(otherDistances)
  })

  test('the same seed gives the same competition', () => {
    const [competition, otherCompetition] = [1, 1].map((seed) =>
      playCompetition(seed, TEST_PLAYERS.average),
    )

    expect(competition).toEqual(otherCompetition)
  })
})

test('the wind goes on from the moment when the player left the bar', () => {
  const waited = addJump(createCompetition(1), jumpOf(120, 10))

  expect(findNextJump(waited)?.start.windStart).toBe(13)
})

test('all jumps of a competition share one wind that goes on', () => {
  let competition = createCompetition(1)
  const starts = FIRST_ROUND.map((distance) => {
    const next = findNextJump(competition)
    competition = addJump(competition, jumpOf(distance, next?.start.windStart))
    return next?.start
  })

  expect(new Set(starts.map((start) => start?.windSeed)).size).toBe(1)
  expect(starts.map((start) => start?.windStart)).toEqual(
    FIRST_ROUND.map((_, index) => index * 3),
  )
  expect(new Set(starts.map((start) => start?.seed)).size).toBe(ATHLETE_COUNT)
})

describe('watching a rival', () => {
  const FRAME = 1000 / 60
  const RIVAL_OPENS = 1
  const skip = Infinity

  function watchJump({ setup, commands }: RecordedRivalJump, speed: number) {
    const jump = createRecordedJump(setup)
    const nextCommand = createCommandReader(commands)
    const advance = () => jump.advance(nextCommand())
    const clock = createStepClock()
    for (let now = 0; !jump.state.result; now += FRAME) {
      if (speed === skip) {
        advance()
      } else {
        clock.passTime(now, speed)
        clock.runSteps(now, advance)
      }
    }
    return explainJump(jump.setup, jump.commands, CALM)
  }

  test.each([
    { way: 'at normal speed', speed: 1 },
    { way: 'at double speed', speed: 2 },
    { way: 'at four times the speed', speed: 4 },
    { way: 'when it is skipped', speed: skip },
  ])('the jump has the result that counts $way', ({ speed }) => {
    const competition = createCompetition(RIVAL_OPENS)
    const [counted] = playRivals(competition, 1, TUNING).jumps
    const recorded = recordRivalJump(competition, TUNING)
    if (!recorded) {
      throw new Error('A rival has to open this competition')
    }

    const watched = addJump(competition, watchJump(recorded, speed))

    expect(watched.jumps).toEqual([counted])
  })

  test('there is nothing to watch when the player is next', () => {
    const competition = playRivals(createCompetition(1), 1, TUNING)

    expect(recordRivalJump(competition, TUNING)).toBeNull()
  })

  test('there is nothing to watch after the last jump', () => {
    const finished = addJumps(createCompetition(1), [
      ...FIRST_ROUND,
      ...FIRST_ROUND,
    ])

    expect(recordRivalJump(finished, TUNING)).toBeNull()
  })
})
