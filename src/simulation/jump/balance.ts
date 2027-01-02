import type { WindDay } from '../../content/wind.ts'
import type { JumpSetup, JumpState } from './jump.ts'
import { createRandom } from '../../shared/random.ts'
import { SEED_OFFSETS } from '../../shared/seedOffsets.ts'
import { playJump, type PlayerSkill } from './computerPlayer.ts'
import type { TestPlayerId } from './testPlayers.ts'
import { drawWindOfDay } from '../wind/windDay.ts'

export const JUMPS_PER_PLAYER = 250

const TENTH = 0.1

export type Lengths = {
  shortest: number
  worstTenth: number
  median: number
  bestTenth: number
  longest: number
}

type ExpectedLengths = {
  worstTenth: number
  shortestMedian: number
  longestMedian: number
  bestTenth: number
}

const EXPECTED_WITHOUT_WIND: Record<TestPlayerId, ExpectedLengths> = {
  basic: {
    worstTenth: 60,
    shortestMedian: 80,
    longestMedian: 100,
    bestTenth: 110,
  },
  average: {
    worstTenth: 75,
    shortestMedian: 105,
    longestMedian: 120,
    bestTenth: 126,
  },
  'very-good': {
    worstTenth: 120,
    shortestMedian: 125,
    longestMedian: 136,
    bestTenth: 136.5,
  },
  perfect: {
    worstTenth: 134,
    shortestMedian: 135,
    longestMedian: 143,
    bestTenth: 144,
  },
}

export function playManyJumps(
  setup: Omit<JumpSetup, 'seed'>,
  skill: PlayerSkill,
  count = JUMPS_PER_PLAYER,
): JumpState[] {
  return Array.from(
    { length: count },
    (_, index) => playJump({ ...setup, seed: index + 1 }, skill).jump.state,
  )
}

export function playJumpsOfDay(
  setup: Omit<JumpSetup, 'seed' | 'wind'>,
  day: WindDay,
  skill: PlayerSkill,
  count = JUMPS_PER_PLAYER,
): JumpState[] {
  return Array.from({ length: count }, (_, index) => {
    const seed = index + 1
    const wind = drawWindOfDay(day, createRandom(seed + SEED_OFFSETS.dayOfWind))
    return playJump({ ...setup, wind, seed }, skill).jump.state
  })
}

export function measureLengths(jumps: JumpState[]): Lengths {
  const sorted = jumps
    .map(({ result }) => result?.distance ?? NaN)
    .sort((shorter, longer) => shorter - longer)
  const lengthAt = (share: number) =>
    sorted[Math.floor((sorted.length - 1) * share)] ?? NaN
  return {
    shortest: lengthAt(0),
    worstTenth: lengthAt(TENTH),
    median: lengthAt(0.5),
    bestTenth: lengthAt(1 - TENTH),
    longest: lengthAt(1),
  }
}

export function findLengthProblems(
  id: TestPlayerId,
  { worstTenth, median, bestTenth }: Lengths,
): string[] {
  const expected = EXPECTED_WITHOUT_WIND[id]
  const problems: string[] = []
  if (!(worstTenth >= expected.worstTenth)) {
    problems.push(
      `${id}: the worst tenth ends at ${worstTenth} m, expected at least ${expected.worstTenth} m`,
    )
  }
  if (!(
    median >= expected.shortestMedian && median <= expected.longestMedian
  )) {
    problems.push(
      `${id}: the median is ${median} m, expected ${expected.shortestMedian}-${expected.longestMedian} m`,
    )
  }
  if (!(bestTenth <= expected.bestTenth)) {
    problems.push(
      `${id}: the best tenth starts at ${bestTenth} m, expected at most ${expected.bestTenth} m`,
    )
  }
  return problems
}
