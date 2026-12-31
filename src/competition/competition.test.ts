import { describe, expect, test } from 'vitest'
import {
  athleteOf,
  COMPETITION_SETUP,
  DEFAULT_JUMPER,
  PLAYER,
  RIVALS,
  type Athlete,
  type Rival,
} from '../content/competition.ts'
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
  athleteInFocus,
  createCompetition,
  findNextJump,
  isPlayerStillToJump,
  isRival,
  isRivalFollowedByRival,
  isRoundFinished,
  placeBeforeJump,
  placeOfLastJump,
  playRivals,
  pointsToLead,
  rankAthletes,
  rankEverybody,
  recordRivalJump,
  type Competition,
  type CompetitionSetup,
  type PlayedJump,
  type RecordedRivalJump,
} from './competition.ts'
import { playCompetition } from './competitionBalance.ts'

const ATHLETE_COUNT = RIVALS.length + 1

function newCompetition(seed: number, changes: Partial<CompetitionSetup> = {}) {
  return createCompetition(seed, { ...COMPETITION_SETUP, ...changes })
}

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

function playersOf(count: number): Athlete[] {
  return Array.from({ length: count }, (_, index) =>
    athleteOf(
      {
        firstName: 'Player',
        lastName: `${index + 1}`,
        country: DEFAULT_JUMPER.country,
      },
      index,
    ),
  )
}

describe('the order of the starts', () => {
  test('everybody jumps once in the first round', () => {
    const { firstRoundOrder } = newCompetition(1)

    expect(firstRoundOrder.map(({ name }) => name).sort()).toEqual(
      [PLAYER, ...RIVALS].map(({ name }) => name).sort(),
    )
  })

  test('another competition has another order', () => {
    const [order, otherOrder] = [1, 2].map(
      (seed) => newCompetition(seed).firstRoundOrder,
    )

    expect(order).not.toEqual(otherOrder)
  })

  test('the second round goes from the last place to the first', () => {
    const afterFirstRound = addJumps(newCompetition(1), FIRST_ROUND)
    const finished = addJumps(afterFirstRound, FIRST_ROUND)

    expect(namesOf(finished.jumps.slice(ATHLETE_COUNT))).toEqual(
      namesOf(rankAthletes(afterFirstRound)).reverse(),
    )
  })

  test('nobody jumps after the second round', () => {
    const finished = addJumps(newCompetition(1), [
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
      ...newCompetition(1),
      firstRoundOrder: order.filter((athlete) => athlete !== undefined),
    }

    expect(isRivalFollowedByRival(competition)).toBe(expected)
  })

  test('the jump of the player does not count as a jump of a rival', () => {
    const competition = {
      ...newCompetition(1),
      firstRoundOrder: [PLAYER, ...RIVALS],
    }

    expect(isRivalFollowedByRival(competition)).toBe(false)
  })
})

describe('the ranking', () => {
  test('a longer jump takes a better place', () => {
    const competition = addJumps(newCompetition(1), [110, 130, 120])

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
    const competition = addJumps(newCompetition(1), [120, 130, 120])

    expect(rankAthletes(competition).map(({ place }) => place)).toEqual([
      1, 2, 2,
    ])
  })

  test('the second round adds the points of both jumps', () => {
    const afterFirstRound = addJumps(newCompetition(1), FIRST_ROUND)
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
    const competition = addJumps(newCompetition(1), [...FIRST_ROUND, 130, 120])

    expect(rankAthletes(competition)).toHaveLength(2)
  })
})

test('the last jump has its place among those who have already jumped', () => {
  const competition = addJumps(newCompetition(1), [110, 130, 120])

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
      newCompetition(1),
      Array.from({ length: jumps }, () => 120),
    )

    expect(isRoundFinished(competition)).toBe(isFinished)
  })
})

describe('the player still has a jump in the round', () => {
  const OWN_INDEX = newCompetition(1).firstRoundOrder.indexOf(PLAYER)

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
      newCompetition(1),
      Array.from({ length: jumps }, () => 120),
    )

    expect(isPlayerStillToJump(competition)).toBe(isStillToJump)
  })
})

const DEFAULT_ROUND_COUNT = COMPETITION_SETUP.roundCount
const rival: Rival = {
  id: 'rival-test',
  name: 'Rival',
  country: PLAYER.country,
  level: 0.5,
}

function jumpWith(athlete: Athlete, round: number, points: number) {
  return { athlete, round, distance: 120, points, windStart: 0 }
}

describe('the points that the next athlete needs to lead', () => {
  const CASES: {
    name: string
    order: Athlete[]
    jumps: Competition['jumps']
    roundCount: number
    expected: number | null
  }[] = [
    {
      name: 'nobody has jumped',
      order: [rival, PLAYER],
      jumps: [],
      roundCount: DEFAULT_ROUND_COUNT,
      expected: null,
    },
    {
      name: 'the player is next in the first round',
      order: [rival, PLAYER],
      jumps: [jumpWith(rival, 1, 120.4)],
      roundCount: DEFAULT_ROUND_COUNT,
      expected: 120.4,
    },
    {
      name: 'a rival is next in the first round',
      order: [PLAYER, rival],
      jumps: [jumpWith(PLAYER, 1, 110.2)],
      roundCount: DEFAULT_ROUND_COUNT,
      expected: 110.2,
    },
    {
      name: 'the first jump of the next one counts in the second round',
      order: [PLAYER, rival],
      jumps: [
        jumpWith(PLAYER, 1, 120),
        jumpWith(rival, 1, 100),
        jumpWith(rival, 2, 130.5),
      ],
      roundCount: DEFAULT_ROUND_COUNT,
      expected: 110.5,
    },
    {
      name: 'a rival who is next in the second round needs their own first jump',
      order: [rival, PLAYER],
      jumps: [
        jumpWith(rival, 1, 120),
        jumpWith(PLAYER, 1, 100),
        jumpWith(PLAYER, 2, 130.5),
      ],
      roundCount: DEFAULT_ROUND_COUNT,
      expected: 110.5,
    },
    {
      name: 'nobody has jumped in the second round',
      order: [rival, PLAYER],
      jumps: [jumpWith(rival, 1, 120), jumpWith(PLAYER, 1, 100)],
      roundCount: DEFAULT_ROUND_COUNT,
      expected: null,
    },
    {
      name: 'the competition is over',
      order: [rival, PLAYER],
      jumps: [jumpWith(rival, 1, 120), jumpWith(PLAYER, 1, 100)],
      roundCount: 1,
      expected: null,
    },
  ]

  test.each(CASES)('$name', ({ order, jumps, roundCount, expected }) => {
    const competition: Competition = {
      ...newCompetition(1, { rivalCount: 1, roundCount }),
      firstRoundOrder: order,
      jumps,
    }

    expect(pointsToLead(competition)).toBe(expected)
  })
})

describe('the jumps of the rivals', () => {
  const SEEDS = [1, 2, 3, 4, 5]

  test.each(SEEDS)('they stop when the player is next, seed %i', (seed) => {
    const competition = playRivals(newCompetition(seed), 1, TUNING)

    expect(findNextJump(competition)?.athlete).toBe(PLAYER)
  })

  test('they do not start the next round', () => {
    const beforePlayer = playRivals(newCompetition(1), 1, TUNING)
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
      playRivals(newCompetition(1), 1, tuning).jumps.map(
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
  const waited = addJump(newCompetition(1), jumpOf(120, 10))

  expect(findNextJump(waited)?.start.windStart).toBe(13)
})

test('all jumps of a competition share one wind that goes on', () => {
  let competition = newCompetition(1)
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
    const competition = newCompetition(RIVAL_OPENS)
    const [counted] = playRivals(competition, 1, TUNING).jumps
    const recorded = recordRivalJump(competition, TUNING)
    if (!recorded) {
      throw new Error('A rival has to open this competition')
    }

    const watched = addJump(competition, watchJump(recorded, speed))

    expect(watched.jumps).toEqual([counted])
  })

  test('there is nothing to watch when the player is next', () => {
    const competition = playRivals(newCompetition(1), 1, TUNING)

    expect(recordRivalJump(competition, TUNING)).toBeNull()
  })

  test('there is nothing to watch after the last jump', () => {
    const finished = addJumps(newCompetition(1), [
      ...FIRST_ROUND,
      ...FIRST_ROUND,
    ])

    expect(recordRivalJump(finished, TUNING)).toBeNull()
  })
})

describe('the chosen size of a competition', () => {
  const countPlayers = ({ firstRoundOrder }: Competition) =>
    firstRoundOrder.filter((athlete) => !isRival(athlete)).length

  test.each([1, 4, RIVALS.length])('%i rivals jump', (rivalCount) => {
    const competition = newCompetition(1, { rivalCount })

    expect(competition.firstRoundOrder).toHaveLength(rivalCount + 1)
    expect(countPlayers(competition)).toBe(1)
  })

  test('other competitions have other rivals', () => {
    const rivals = Array.from({ length: 20 }, (_, seed) =>
      namesOf(rivalsOf(newCompetition(seed, { rivalCount: 1 }))),
    )

    expect(new Set(rivals.flat()).size).toBeGreaterThan(3)
  })

  test.each([1, 2, 4])('it ends after %i rounds', (roundCount) => {
    const competition = newCompetition(1, { rivalCount: 1, roundCount })
    const jumps = Array.from({ length: 2 * roundCount }, () => 120)

    const beforeLast = addJumps(competition, jumps.slice(1))

    expect(findNextJump(beforeLast)?.round).toBe(roundCount)
    expect(findNextJump(addJumps(competition, jumps))).toBeNull()
  })
})

describe('a player with the name of a rival', () => {
  const namesake: Athlete = { ...PLAYER, name: RIVALS[0]?.name ?? '' }
  const competition: Competition = {
    ...newCompetition(1, { players: [namesake] }),
    firstRoundOrder: [namesake, ...RIVALS],
  }

  test('has their own row in the table', () => {
    const standings = rankAthletes(addJumps(competition, [100, 120]))

    expect(standings.map(({ distances }) => distances)).toEqual([[120], [100]])
  })

  test('gets the place of their own jump', () => {
    expect(placeOfLastJump(addJumps(competition, [120, 100]))).toBe(2)
  })

  test('still has to jump after the jump of that rival', () => {
    const rivalFirst = {
      ...competition,
      firstRoundOrder: [...RIVALS.slice(0, 1), namesake],
    }

    expect(isPlayerStillToJump(addJumps(rivalFirst, [120]))).toBe(true)
  })
})

describe('the athlete in focus', () => {
  const [rival] = RIVALS.slice(0, 1)
  const [person, otherPerson] = playersOf(2)
  if (!rival || !person || !otherPerson) {
    throw new Error('Two people and a rival are needed')
  }

  function focusAfter(
    firstRoundOrder: Athlete[],
    distances: number[],
    hasJustJumped: boolean,
  ) {
    const competition = { ...newCompetition(1), firstRoundOrder }
    return athleteInFocus(addJumps(competition, distances), hasJustJumped)
  }

  test.each([
    { moment: 'before a jump', distances: [], hasJustJumped: false },
    { moment: 'after a rival', distances: [120], hasJustJumped: true },
  ])('is the only person $moment', ({ distances, hasJustJumped }) => {
    expect(focusAfter([rival, person], distances, hasJustJumped)).toBe(person)
  })

  test.each([
    {
      moment: 'before the jump of a person',
      distances: [120],
      hasJustJumped: false,
      expected: person,
    },
    {
      moment: 'after the jump of a person',
      distances: [120, 110],
      hasJustJumped: true,
      expected: person,
    },
    {
      moment: 'during the jump of a rival',
      distances: [],
      hasJustJumped: false,
      expected: rival,
    },
  ])(
    'is whoever jumps among several people $moment',
    ({ distances, hasJustJumped, expected }) => {
      const order = [rival, person, otherPerson]

      expect(focusAfter(order, distances, hasJustJumped)).toBe(expected)
    },
  )
})

describe('several people at one computer', () => {
  const playerOne = athleteOf(DEFAULT_JUMPER, 0)
  const playerTwo = athleteOf(DEFAULT_JUMPER, 1)

  test('all people take part', () => {
    const competition = newCompetition(1, {
      players: playersOf(3),
      rivalCount: 2,
      roundCount: 2,
    })

    expect(competition.firstRoundOrder).toHaveLength(5)
    expect(competition.jumpSeeds).toHaveLength(10)
  })

  test('people without rivals', () => {
    const players = playersOf(2)
    const competition = newCompetition(1, {
      players,
      rivalCount: 0,
      roundCount: 1,
    })
    const finished = addJumps(competition, [100, 110])

    expect(competition.firstRoundOrder.map(({ id }) => id).sort()).toEqual(
      players.map(({ id }) => id).sort(),
    )
    expect(findNextJump(finished)).toBeNull()
  })

  test('the second round goes from the last place to the first', () => {
    const competition = newCompetition(1, {
      players: playersOf(3),
      rivalCount: 0,
      roundCount: 2,
    })
    const [first, second, third] = competition.firstRoundOrder
    const played = addJumps(competition, [120, 100, 110])
    const nextIds = [[], [90], [90, 90]].map(
      (distances) => findNextJump(addJumps(played, distances))?.athlete.id,
    )

    expect(nextIds).toEqual([second?.id, third?.id, first?.id])
  })

  test('two people with the same name', () => {
    const competition = newCompetition(1, {
      players: [playerOne, playerTwo],
      rivalCount: 0,
      roundCount: 1,
    })
    const standings = rankAthletes(addJumps(competition, [100, 120]))

    expect(standings.map(({ place }) => place)).toEqual([1, 2])
    expect(standings.map(({ distances }) => distances)).toEqual([[120], [100]])
    expect(standings.map(({ athlete }) => athlete.name)).toEqual([
      PLAYER.name,
      PLAYER.name,
    ])
  })

  test('rivals stop before each person', () => {
    const players = playersOf(2)
    const [first, second] = players
    const [firstRival, secondRival] = RIVALS
    if (!first || !second || !firstRival || !secondRival) {
      throw new Error('Two players and two rivals are needed')
    }
    const competition: Competition = {
      ...newCompetition(1, { players, rivalCount: 2, roundCount: 1 }),
      firstRoundOrder: [firstRival, first, secondRival, second],
    }
    const beforeFirst = playRivals(competition, 1, TUNING)
    const beforeSecond = playRivals(
      addJump(beforeFirst, jumpOf(120)),
      1,
      TUNING,
    )

    expect(findNextJump(beforeFirst)?.athlete).toBe(first)
    expect(findNextJump(beforeSecond)?.athlete).toBe(second)
  })

  test('one person has jumped, another not', () => {
    const [firstRival] = RIVALS
    if (!firstRival) {
      throw new Error('A rival is needed')
    }
    const competition: Competition = {
      ...newCompetition(1, {
        players: [playerOne, playerTwo],
        rivalCount: 1,
      }),
      firstRoundOrder: [playerOne, firstRival, playerTwo],
    }

    expect(isPlayerStillToJump(addJumps(competition, [120]))).toBe(true)
  })

  test('all people have jumped', () => {
    const [firstRival] = RIVALS
    if (!firstRival) {
      throw new Error('A rival is needed')
    }
    const competition: Competition = {
      ...newCompetition(1, {
        players: [playerOne, playerTwo],
        rivalCount: 1,
      }),
      firstRoundOrder: [playerOne, playerTwo, firstRival],
    }

    expect(isPlayerStillToJump(addJumps(competition, [120, 130]))).toBe(false)
  })
})

describe('the place before the jump', () => {
  test.each([
    {
      name: 'nobody has jumped',
      order: [rival, PLAYER],
      jumps: [],
      roundCount: DEFAULT_ROUND_COUNT,
      expected: null,
    },
    {
      name: 'the first round is running',
      order: [rival, PLAYER],
      jumps: [jumpWith(rival, 1, 120)],
      roundCount: DEFAULT_ROUND_COUNT,
      expected: null,
    },
    {
      name: 'the next athlete was last of two',
      order: [rival, PLAYER],
      jumps: [jumpWith(rival, 1, 130), jumpWith(PLAYER, 1, 100)],
      roundCount: DEFAULT_ROUND_COUNT,
      expected: 2,
    },
    {
      name: 'the next athlete won the first round',
      order: [rival, PLAYER],
      jumps: [
        jumpWith(rival, 1, 130),
        jumpWith(PLAYER, 1, 100),
        jumpWith(PLAYER, 2, 110),
      ],
      roundCount: DEFAULT_ROUND_COUNT,
      expected: 1,
    },
    {
      name: 'the competition is over',
      order: [rival, PLAYER],
      jumps: [jumpWith(rival, 1, 120), jumpWith(PLAYER, 1, 100)],
      roundCount: 1,
      expected: null,
    },
  ])('$name', ({ order, jumps, roundCount, expected }) => {
    const competition: Competition = {
      ...newCompetition(1, { rivalCount: 1, roundCount }),
      firstRoundOrder: order,
      jumps,
    }

    expect(placeBeforeJump(competition)).toBe(expected)
  })
})

describe('the present table', () => {
  const otherRival: Rival = {
    id: 'rival-other',
    name: 'Other Rival',
    country: PLAYER.country,
    level: 0.5,
  }

  function competitionWith(
    order: Athlete[],
    jumps: Competition['jumps'],
  ): Competition {
    return {
      ...newCompetition(1, { rivalCount: order.length - 1 }),
      firstRoundOrder: order,
      jumps,
    }
  }

  test('before the first jump everybody waits without a place', () => {
    const order = [rival, otherRival, PLAYER]
    const rows = rankEverybody(competitionWith(order, []))

    expect(namesOf(rows)).toEqual(order.map(({ name }) => name))
    expect(
      rows.map(({ place, distances, points }) => ({
        place,
        distances,
        points,
      })),
    ).toEqual(order.map(() => ({ place: null, distances: [], points: 0 })))
  })

  test('in the first round the one who has jumped comes first', () => {
    const order = [rival, otherRival, PLAYER]
    const rows = rankEverybody(
      competitionWith(order, [jumpWith(otherRival, 1, 120)]),
    )

    expect(
      rows.map(({ athlete, place, distances, points }) => ({
        name: athlete.name,
        place,
        distances,
        points,
      })),
    ).toEqual([
      { name: otherRival.name, place: 1, distances: [120], points: 120 },
      { name: rival.name, place: null, distances: [], points: 0 },
      { name: PLAYER.name, place: null, distances: [], points: 0 },
    ])
  })

  test('in the second round the waiting one follows the one who jumped twice', () => {
    const competition = competitionWith(
      [rival, PLAYER],
      [
        jumpWith(rival, 1, 130),
        jumpWith(PLAYER, 1, 100),
        jumpWith(PLAYER, 2, 110),
      ],
    )
    const rows = rankEverybody(competition)

    expect(
      rows.map(({ athlete, place, distances, points }) => ({
        name: athlete.name,
        place,
        distances,
        points,
      })),
    ).toEqual([
      { name: PLAYER.name, place: 1, distances: [120, 120], points: 210 },
      { name: rival.name, place: null, distances: [120], points: 130 },
    ])
  })

  test('after a whole round nobody waits without a place', () => {
    const rows = rankEverybody(
      competitionWith(
        [rival, PLAYER],
        [jumpWith(rival, 1, 130), jumpWith(PLAYER, 1, 100)],
      ),
    )

    expect(rows.map(({ place }) => place)).toEqual([1, 2])
  })
})

function rivalsOf({ firstRoundOrder }: Competition) {
  return firstRoundOrder.filter(isRival).map((athlete) => ({ athlete }))
}
