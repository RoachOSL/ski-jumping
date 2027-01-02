import { z } from 'zod'
import {
  COMPETITION_SETUP,
  COUNTRIES,
  DEFAULT_JUMPER,
  LARGEST_COMPETITION,
  type Jumper,
} from '../content/competition.ts'
import { RIVALS } from '../content/rivals.ts'

export type ChoiceField = keyof Jumper | 'rivalCount' | 'roundCount'

export const LONGEST_NAME = 16

export const MOST_JUMPERS = 4

export const FEWEST_RIVALS = 1

const MOST_ROUNDS = 4

export const ROUND_COUNTS = numbersUpTo(MOST_ROUNDS)

const nameSchema = z.string().trim().min(1).max(LONGEST_NAME)

const countrySchema = z.enum(COUNTRIES)

function countSchema(allowed: readonly number[]) {
  return z.number().refine((value) => allowed.includes(value))
}

export const jumperSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  country: countrySchema,
})

export const competitionChoicesSchema = z
  .object({
    jumpers: z.array(jumperSchema).min(1).max(MOST_JUMPERS),
    rivalCount: z.number(),
    roundCount: countSchema(ROUND_COUNTS),
  })
  .refine(
    ({ jumpers, rivalCount }) =>
      rivalCountsFor(jumpers.length).includes(rivalCount),
    { path: ['rivalCount'] },
  )

export type CompetitionChoices = z.infer<typeof competitionChoicesSchema>

export const DEFAULT_CHOICES: CompetitionChoices = {
  jumpers: [DEFAULT_JUMPER],
  rivalCount: COMPETITION_SETUP.rivalCount,
  roundCount: COMPETITION_SETUP.roundCount,
}

function numbersUpTo(largest: number): number[] {
  return Array.from({ length: largest }, (_, index) => index + 1)
}

export function mostRivalsFor(jumperCount: number): number {
  return Math.min(RIVALS.length, LARGEST_COMPETITION - jumperCount)
}

export function rivalCountsFor(jumperCount: number): number[] {
  return numbersUpTo(mostRivalsFor(jumperCount)).filter(
    (count) => count >= FEWEST_RIVALS,
  )
}

export function readChoices(
  fields: Partial<Record<keyof CompetitionChoices, unknown>>,
): CompetitionChoices {
  const { rivalCount, roundCount } = DEFAULT_CHOICES
  const jumpers = readJumpers(fields.jumpers, DEFAULT_CHOICES.jumpers)
  const mostRivals = mostRivalsFor(jumpers.length)
  return {
    jumpers,
    rivalCount: readCount(
      fields.rivalCount,
      rivalCountsFor(jumpers.length),
      Math.min(rivalCount, mostRivals),
    ),
    roundCount: readCount(fields.roundCount, ROUND_COUNTS, roundCount),
  }
}

function readJumpers(value: unknown, defaultJumpers: Jumper[]): Jumper[] {
  if (!Array.isArray(value) || value.length === 0) {
    return defaultJumpers
  }
  return value.slice(0, MOST_JUMPERS).map((jumper) => readJumper(jumper))
}

export function readJumper(value: unknown): Jumper {
  const fields = fieldsOf(value)
  return {
    firstName: readName(fields.firstName, DEFAULT_JUMPER.firstName),
    lastName: readName(fields.lastName, DEFAULT_JUMPER.lastName),
    country: readCountry(fields.country),
  }
}

export function fieldsOf(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? { ...value } : {}
}

function readName(value: unknown, defaultName: string): string {
  const text =
    typeof value === 'string' ? value.trim().slice(0, LONGEST_NAME) : value
  const parsed = nameSchema.safeParse(text)
  return parsed.success ? parsed.data : defaultName
}

function readCountry(value: unknown): Jumper['country'] {
  const parsed = countrySchema.safeParse(value)
  return parsed.success ? parsed.data : DEFAULT_JUMPER.country
}

function readCount(
  value: unknown,
  allowed: readonly number[],
  defaultCount: number,
): number {
  const parsed = countSchema(allowed).safeParse(value)
  return parsed.success ? parsed.data : defaultCount
}
