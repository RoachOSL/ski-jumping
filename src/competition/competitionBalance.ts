import { COMPETITION_SETUP } from '../content/competition.ts'
import { TUNING } from '../content/tuning.ts'
import type { WindDay } from '../content/wind.ts'
import type { PlayerSkill } from '../simulation/jump/computerPlayer.ts'
import { createRandom } from '../shared/random.ts'
import { drawWindOfDay } from '../simulation/wind/windDay.ts'
import {
  addJump,
  createCompetition,
  findNextJump,
  isRival,
  playComputerJump,
  playRivals,
  rankEverybody,
  type Competition,
} from './competition.ts'

export function playCompetition(
  seed: number,
  playerSkill: PlayerSkill,
): Competition {
  return playAllRounds(createCompetition(seed, COMPETITION_SETUP), playerSkill)
}

export function playCompetitionOnDay(
  day: WindDay,
  seed: number,
  playerSkill: PlayerSkill,
): Competition {
  const wind = drawWindOfDay(day, createRandom(seed))
  const competition = createCompetition(seed, COMPETITION_SETUP)
  return playAllRounds({ ...competition, wind }, playerSkill)
}

function playAllRounds(
  start: Competition,
  playerSkill: PlayerSkill,
): Competition {
  let competition = start
  for (let round = 1; round <= competition.roundCount; round++) {
    competition = playRivals(competition, round, TUNING)
    const next = findNextJump(competition)
    if (next && !isRival(next.athlete)) {
      competition = addJump(
        competition,
        playComputerJump(next.start, playerSkill, TUNING),
      )
    }
    competition = playRivals(competition, round, TUNING)
  }
  return competition
}

export type PlacesOfAthlete = {
  name: string
  winShare: number
  podiumShare: number
  averagePlace: number
}

const LAST_PODIUM_PLACE = 3

export function summarizePlaces(
  competitions: Competition[],
): PlacesOfAthlete[] {
  const places = new Map<string, number[]>()
  for (const competition of competitions) {
    for (const { athlete, place } of rankEverybody(competition)) {
      if (place !== null) {
        const own = places.get(athlete.name) ?? []
        own.push(place)
        places.set(athlete.name, own)
      }
    }
  }
  const shareOf = (own: number[], lastPlace: number) =>
    own.filter((place) => place <= lastPlace).length / competitions.length
  return [...places].map(([name, own]) => ({
    name,
    winShare: shareOf(own, 1),
    podiumShare: shareOf(own, LAST_PODIUM_PLACE),
    averagePlace: own.reduce((sum, place) => sum + place, 0) / own.length,
  }))
}
