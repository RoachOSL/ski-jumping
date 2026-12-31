import {
  COMPETITION_SETUP,
  COUNTRIES,
  DEFAULT_JUMPER,
  RIVALS,
  type Jumper,
} from '../content/competition.ts'

export type CompetitionChoices = {
  jumpers: Jumper[]
  rivalCount: number
  roundCount: number
}

export type ChoiceField = keyof Jumper | 'rivalCount' | 'roundCount'

export const LONGEST_NAME = 16

export const MOST_JUMPERS = 4

const MOST_ROUNDS = 4

export const RIVAL_COUNTS = [0, ...numbersUpTo(RIVALS.length)]

export const ROUND_COUNTS = numbersUpTo(MOST_ROUNDS)

export const DEFAULT_CHOICES: CompetitionChoices = {
  jumpers: [DEFAULT_JUMPER],
  rivalCount: COMPETITION_SETUP.rivalCount,
  roundCount: COMPETITION_SETUP.roundCount,
}

function numbersUpTo(largest: number): number[] {
  return Array.from({ length: largest }, (_, index) => index + 1)
}

export function readChoices(
  fields: Partial<Record<keyof CompetitionChoices, unknown>>,
): CompetitionChoices {
  const { jumpers, rivalCount, roundCount } = DEFAULT_CHOICES
  return {
    jumpers: readJumpers(fields.jumpers, jumpers),
    rivalCount: readCount(fields.rivalCount, RIVAL_COUNTS, rivalCount),
    roundCount: readCount(fields.roundCount, ROUND_COUNTS, roundCount),
  }
}

function readJumpers(value: unknown, defaultJumpers: Jumper[]): Jumper[] {
  if (!Array.isArray(value) || value.length === 0) {
    return defaultJumpers
  }
  return value.slice(0, MOST_JUMPERS).map((jumper) => readJumper(jumper))
}

function readJumper(value: unknown): Jumper {
  const fields = fieldsOf(value)
  return {
    firstName: readName(fields.firstName, DEFAULT_JUMPER.firstName),
    lastName: readName(fields.lastName, DEFAULT_JUMPER.lastName),
    country:
      COUNTRIES.find((country) => country === fields.country) ??
      DEFAULT_JUMPER.country,
  }
}

export function fieldsOf(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? { ...value } : {}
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
  return allowed.find((count) => count === value) ?? defaultCount
}
