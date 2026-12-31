import {
  PLAYER,
  RIVALS,
  ROUND_COUNT,
  type Athlete,
  type CountryCode,
  type Rival,
} from '../content/competition.ts'
import { LARGE_HILL } from '../content/hill.ts'
import type { Tuning } from '../content/tuning.ts'
import type { WindSetting } from '../content/wind.ts'
import {
  playJump,
  type PlayerSkill,
} from '../simulation/jump/computerPlayer.ts'
import { measureJump } from '../simulation/jump/explainJump.ts'
import { createHill } from '../simulation/jump/hill.ts'
import type { Command, JumpSetup } from '../simulation/jump/jump.ts'
import { createRandom, drawSeed, type Random } from '../simulation/random.ts'
import { placeAmong, sumPoints } from '../simulation/scoring/scoring.ts'
import { drawCompetition } from './drawCompetition.ts'
import { skillOfLevel } from './rivalSkill.ts'
import { scoreJump, type ScoredJump } from './scoreJump.ts'

const SECONDS_BETWEEN_STARTS = 3

export type JumpStart = Pick<
  JumpSetup,
  'wind' | 'seed' | 'windSeed' | 'windStart'
>

export type CompetitionJump = {
  athlete: Athlete
  round: number
  distance: number
  points: number
  windStart: number
}

export type PlayedJump = ScoredJump & { windStart: number }

export type RecordedRivalJump = { setup: JumpSetup; commands: Command[] }

export type Competition = {
  wind: WindSetting
  judges: CountryCode[]
  windSeed: number
  jumpSeeds: number[]
  firstRoundOrder: Athlete[]
  jumps: CompetitionJump[]
}

export type NextJump = { athlete: Athlete; round: number; start: JumpStart }

export type Standing = {
  athlete: Athlete
  place: number
  distances: number[]
  points: number
}

const hill = createHill(LARGE_HILL)

export function createCompetition(seed: number): Competition {
  const random = createRandom(seed)
  const { wind, judges } = drawCompetition(random)
  const firstRoundOrder = shuffle<Athlete>([PLAYER, ...RIVALS], random)
  return {
    wind,
    judges,
    windSeed: drawSeed(random),
    jumpSeeds: Array.from(
      { length: firstRoundOrder.length * ROUND_COUNT },
      () => drawSeed(random),
    ),
    firstRoundOrder,
    jumps: [],
  }
}

function shuffle<Item>(items: readonly Item[], random: Random): Item[] {
  const remaining = [...items]
  return items.flatMap(() =>
    remaining.splice(Math.floor(random() * remaining.length), 1),
  )
}

export function findNextJump(competition: Competition): NextJump | null {
  const { wind, windSeed, jumpSeeds, firstRoundOrder, jumps } = competition
  const athleteCount = firstRoundOrder.length
  const round = Math.floor(jumps.length / athleteCount) + 1
  const seed = jumpSeeds[jumps.length]
  const athlete = startOrder(competition, round)[jumps.length % athleteCount]
  if (seed === undefined || !athlete) {
    return null
  }
  const previous = jumps.at(-1)
  const windStart = previous ? previous.windStart + SECONDS_BETWEEN_STARTS : 0
  return { athlete, round, start: { wind, seed, windSeed, windStart } }
}

function startOrder(competition: Competition, round: number): Athlete[] {
  return round === 1
    ? competition.firstRoundOrder
    : rankRound(competition, round - 1)
        .map(({ athlete }) => athlete)
        .reverse()
}

export function addJump(
  competition: Competition,
  jump: PlayedJump,
): Competition {
  const next = findNextJump(competition)
  if (!next) {
    throw new Error('The competition is already finished')
  }
  const { athlete, round } = next
  const { distance } = jump.result
  const points = scoreJump(jump).total
  return {
    ...competition,
    jumps: [
      ...competition.jumps,
      { athlete, round, distance, points, windStart: jump.windStart },
    ],
  }
}

export function playRivals(
  competition: Competition,
  round: number,
  tuning: Tuning,
): Competition {
  let current = competition
  let next = findNextJump(current)
  while (next?.round === round && isRival(next.athlete)) {
    current = addJump(
      current,
      playComputerJump(next.start, skillOfLevel(next.athlete.level), tuning),
    )
    next = findNextJump(current)
  }
  return current
}

export function isRival(athlete: Athlete): athlete is Rival {
  return 'level' in athlete
}

export function playComputerJump(
  start: JumpStart,
  skill: PlayerSkill,
  tuning: Tuning,
): PlayedJump {
  const { setup, commands } = recordComputerJump(start, skill, tuning)
  return { ...measureJump(setup, commands), seed: start.seed }
}

function recordComputerJump(
  start: JumpStart,
  skill: PlayerSkill,
  tuning: Tuning,
): RecordedRivalJump {
  const setup = { hill, tuning, ...start }
  return { setup, commands: playJump(setup, skill).commands }
}

export function recordRivalJump(
  competition: Competition,
  tuning: Tuning,
): RecordedRivalJump | null {
  const next = findNextJump(competition)
  return next && isRival(next.athlete)
    ? recordComputerJump(next.start, skillOfLevel(next.athlete.level), tuning)
    : null
}

export function isRivalFollowedByRival(competition: Competition): boolean {
  const { jumps, firstRoundOrder } = competition
  const round = findNextJump(competition)?.round
  if (round === undefined) {
    return false
  }
  const position = jumps.length % firstRoundOrder.length
  const [current, following] = startOrder(competition, round).slice(position)
  return [current, following].every(
    (athlete) => athlete !== undefined && isRival(athlete),
  )
}

export function isRoundFinished({
  jumps,
  firstRoundOrder,
}: Competition): boolean {
  return jumps.length > 0 && jumps.length % firstRoundOrder.length === 0
}

export function isPlayerStillToJump(competition: Competition): boolean {
  const round = findNextJump(competition)?.round
  return (
    round !== undefined &&
    !competition.jumps.some(
      (jump) => jump.round === round && jump.athlete.name === PLAYER.name,
    )
  )
}

export function pointsOfPlayer({ jumps }: Competition): number {
  return sumPoints(
    jumps
      .filter(({ athlete }) => athlete.name === PLAYER.name)
      .map(({ points }) => points),
  )
}

export function pointsToLead(competition: Competition): number {
  const [leader] = rankAthletes(competition)
  return sumPoints([leader?.points ?? 0, -pointsOfPlayer(competition)])
}

export function placeOfLastJump(competition: Competition): number {
  const name = competition.jumps.at(-1)?.athlete.name
  const own = rankAthletes(competition).find(
    ({ athlete }) => athlete.name === name,
  )
  if (!own) {
    throw new Error('Nobody has jumped yet')
  }
  return own.place
}

export function rankAthletes(competition: Competition): Standing[] {
  return rankRound(competition, competition.jumps.at(-1)?.round ?? 1)
}

function rankRound({ jumps }: Competition, round: number): Standing[] {
  const results = jumps
    .filter((jump) => jump.round === round)
    .map(({ athlete }) => {
      const own = jumps.filter(
        (jump) => jump.athlete.name === athlete.name && jump.round <= round,
      )
      return {
        athlete,
        distances: own.map(({ distance }) => distance),
        points: sumPoints(own.map(({ points }) => points)),
      }
    })
  const allPoints = results.map(({ points }) => points)
  return results
    .map((result) => ({
      ...result,
      place: placeAmong(result.points, allPoints),
    }))
    .sort((standing, otherStanding) => standing.place - otherStanding.place)
}
