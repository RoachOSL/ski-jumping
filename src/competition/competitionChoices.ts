import {
  COMPETITION_SETUP,
  COUNTRIES,
  DEFAULT_JUMPER,
  RIVALS,
  type Jumper,
} from '../content/competition.ts'

export type CompetitionChoices = {
  jumper: Jumper
  rivalCount: number
  roundCount: number
}

export type ChoiceField = keyof Jumper | 'rivalCount' | 'roundCount'

export const LONGEST_NAME = 16

const MOST_ROUNDS = 4

export const RIVAL_COUNTS = numbersUpTo(RIVALS.length)

export const ROUND_COUNTS = numbersUpTo(MOST_ROUNDS)

export const DEFAULT_CHOICES: CompetitionChoices = {
  jumper: DEFAULT_JUMPER,
  rivalCount: COMPETITION_SETUP.rivalCount,
  roundCount: COMPETITION_SETUP.roundCount,
}

function numbersUpTo(largest: number): number[] {
  return Array.from({ length: largest }, (_, index) => index + 1)
}

export function readChoices(
  fields: Partial<Record<ChoiceField, unknown>>,
): CompetitionChoices {
  const { jumper, rivalCount, roundCount } = DEFAULT_CHOICES
  return {
    jumper: {
      firstName: readName(fields.firstName, jumper.firstName),
      lastName: readName(fields.lastName, jumper.lastName),
      country:
        COUNTRIES.find((country) => country === fields.country) ??
        jumper.country,
    },
    rivalCount: readCount(fields.rivalCount, RIVAL_COUNTS, rivalCount),
    roundCount: readCount(fields.roundCount, ROUND_COUNTS, roundCount),
  }
}

function readName(value: unknown, defaultName: string): string {
  const name =
    typeof value === 'string' ? value.trim().slice(0, LONGEST_NAME) : ''
  return name === '' ? defaultName : name
}

function readCount(
  value: unknown,
  allowed: readonly number[],
  defaultCount: number,
): number {
  return allowed.find((count) => count === Number(value)) ?? defaultCount
}
