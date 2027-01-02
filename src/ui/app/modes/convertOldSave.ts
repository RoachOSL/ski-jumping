import { MOST_GUESTS } from '@/competition/competitionChoices.ts'
import { lowestFreeNumber, readJumper } from '@/competition/numberedJumper.ts'
import {
  DEFAULT_JUMPER_NUMBER,
  type Jumper,
  type NumberedJumper,
} from '@/content/competition.ts'

const MOST_OLD_JUMPERS = MOST_GUESTS + 1

export function readOldJumpers(value: unknown): Jumper[] {
  return Array.isArray(value)
    ? value.slice(0, MOST_OLD_JUMPERS).map(readJumper)
    : []
}

export function guestsFrom(
  jumpers: readonly Jumper[],
  ownJumper: NumberedJumper | null,
): NumberedJumper[] {
  const ownPlace = placeOfOwnJumper(jumpers, ownJumper)
  const ownNumber = ownJumper?.number ?? DEFAULT_JUMPER_NUMBER
  return jumpers
    .filter((_, place) => place !== ownPlace)
    .slice(0, MOST_GUESTS)
    .reduce<NumberedJumper[]>((guests, jumper) => {
      const takenNumbers = [ownNumber, ...guests.map(({ number }) => number)]
      const number = lowestFreeNumber(takenNumbers)
      return [...guests, { ...jumper, number }]
    }, [])
}

function placeOfOwnJumper(
  jumpers: readonly Jumper[],
  ownJumper: NumberedJumper | null,
): number {
  return ownJumper === null
    ? 0
    : jumpers.findIndex((jumper) => isSameJumper(jumper, ownJumper))
}

function isSameJumper(jumper: Jumper, otherJumper: Jumper): boolean {
  return (
    jumper.firstName === otherJumper.firstName &&
    jumper.lastName === otherJumper.lastName &&
    jumper.country === otherJumper.country
  )
}
