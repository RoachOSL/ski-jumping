import {
  RIVALS,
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
import { createRandom, drawSeed, type Random } from '../shared/random.ts'
import { placeAmong, sumPoints } from '../simulation/scoring/scoring.ts'
import { drawCompetition } from './drawCompetition.ts'
import { drawRivalSkill } from './rivalSkill.ts'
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

export type CompetitionSetup = {
  players: Athlete[]
  rivalCount: number
  roundCount: number
}

export type Competition = {
  roundCount: number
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

export type PresentStanding = Omit<Standing, 'place'> & {
  place: number | null
}

const hill = createHill(LARGE_HILL)

export function createCompetition(
  seed: number,
  { players, rivalCount, roundCount }: CompetitionSetup,
): Competition {
  const random = createRandom(seed)
  const { wind, judges } = drawCompetition(random)
  const everybody = shuffle<Athlete>([...players, ...RIVALS], random)
  const windSeed = drawSeed(random)
  const jumpSeeds = Array.from(
    { length: (rivalCount + players.length) * roundCount },
    () => drawSeed(random),
  )
  const chosenRivals = shuffle(RIVALS, random).slice(0, rivalCount)
  return {
    roundCount,
    wind,
    judges,
    windSeed,
    jumpSeeds,
    firstRoundOrder: everybody.filter(
      (athlete) => !isRival(athlete) || chosenRivals.includes(athlete),
    ),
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
    current = playNextRival(current, tuning)
    next = findNextJump(current)
  }
  return current
}

export function playNextRival(
  competition: Competition,
  tuning: Tuning,
): Competition {
  const next = findNextJump(competition)
  return next && isRival(next.athlete)
    ? addJump(
        competition,
        playComputerJump(
          next.start,
          drawRivalSkill(next.athlete.chances, next.start.seed),
          tuning,
        ),
      )
    : competition
}

export function isRival(athlete: Athlete): athlete is Rival {
  return 'chances' in athlete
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
    ? recordComputerJump(
        next.start,
        drawRivalSkill(next.athlete.chances, next.start.seed),
        tuning,
      )
    : null
}

export function isRoundFinished({
  jumps,
  firstRoundOrder,
}: Competition): boolean {
  return jumps.length > 0 && jumps.length % firstRoundOrder.length === 0
}

export function startNumberOf(
  { firstRoundOrder }: Competition,
  athlete: Athlete,
): number {
  return (
    firstRoundOrder.findIndex((starter) => isSameAthlete(starter, athlete)) + 1
  )
}

export function isPlayerStillToJump(competition: Competition): boolean {
  const round = findNextJump(competition)?.round
  return (
    round !== undefined &&
    waitingAthletes(competition, round).some((athlete) => !isRival(athlete))
  )
}

export function athleteInFocus(
  competition: Competition,
  hasJustJumped: boolean,
): Athlete | null {
  const people = competition.firstRoundOrder.filter(
    (athlete) => !isRival(athlete),
  )
  const [onlyPerson] = people
  if (onlyPerson && people.length === 1) {
    return onlyPerson
  }
  const jump = hasJustJumped
    ? competition.jumps.at(-1)
    : findNextJump(competition)
  return jump?.athlete ?? null
}

export function pointsToLead(competition: Competition): number | null {
  const next = findNextJump(competition)
  const [leader] = next ? rankRound(competition, next.round) : []
  if (!next || !leader) {
    return null
  }
  const ownPoints = competition.jumps
    .filter(({ athlete }) => isSameAthlete(athlete, next.athlete))
    .map(({ points }) => points)
  return sumPoints([leader.points, -sumPoints(ownPoints)])
}

export function placeOfLastJump(competition: Competition): number {
  const last = competition.jumps.at(-1)
  const own = rankAthletes(competition).find(
    ({ athlete }) => last && isSameAthlete(athlete, last.athlete),
  )
  if (!own) {
    throw new Error('Nobody has jumped yet')
  }
  return own.place
}

function isSameAthlete(athlete: Athlete, otherAthlete: Athlete): boolean {
  return athlete.id === otherAthlete.id
}

export function rankAthletes(competition: Competition): Standing[] {
  return rankRound(competition, presentRound(competition))
}

export function presentRound({ jumps }: Competition): number {
  return jumps.at(-1)?.round ?? 1
}

function rankRound({ jumps }: Competition, round: number): Standing[] {
  const jumpsSoFar = jumps.filter((jump) => jump.round <= round)
  const results = jumps
    .filter((jump) => jump.round === round)
    .map(({ athlete }) => sumJumpsOf(athlete, jumpsSoFar))
  const allPoints = results.map(({ points }) => points)
  return results
    .map((result) => ({
      ...result,
      place: placeAmong(result.points, allPoints),
    }))
    .sort((standing, otherStanding) => standing.place - otherStanding.place)
}

export function placeBeforeJump(competition: Competition): number | null {
  const next = findNextJump(competition)
  if (!next || next.round === 1) {
    return null
  }
  const previous = rankRound(competition, next.round - 1)
  return (
    previous.find(({ athlete }) => isSameAthlete(athlete, next.athlete))
      ?.place ?? null
  )
}

export function rankEverybody(competition: Competition): PresentStanding[] {
  return [
    ...rankAthletes(competition),
    ...waitingAthletes(competition, presentRound(competition)).map(
      (athlete) => ({
        ...sumJumpsOf(athlete, competition.jumps),
        place: null,
      }),
    ),
  ]
}

function sumJumpsOf(
  athlete: Athlete,
  jumps: Competition['jumps'],
): Omit<Standing, 'place'> {
  const own = jumps.filter((jump) => isSameAthlete(jump.athlete, athlete))
  return {
    athlete,
    distances: own.map(({ distance }) => distance),
    points: sumPoints(own.map(({ points }) => points)),
  }
}

function waitingAthletes(competition: Competition, round: number): Athlete[] {
  const { jumps, firstRoundOrder } = competition
  const hasJumped = (athlete: Athlete) =>
    jumps.some(
      (jump) => jump.round === round && isSameAthlete(jump.athlete, athlete),
    )
  const order =
    round === 1
      ? firstRoundOrder
      : rankRound(competition, round - 1).map(({ athlete }) => athlete)
  return order.filter((athlete) => !hasJumped(athlete))
}
