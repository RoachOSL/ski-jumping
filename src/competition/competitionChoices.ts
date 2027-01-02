import { z } from 'zod'
import {
  COMPETITION_SETUP,
  LARGEST_COMPETITION,
  type Jumper,
  type NumberedJumper,
} from '../content/competition.ts'
import { RIVALS } from '../content/rivals.ts'
import { numberedJumperSchema, readNumberedJumper } from './numberedJumper.ts'

export type ChoiceField = keyof Jumper | 'rivalCount' | 'roundCount'

export const MOST_GUESTS = 3

export const NUMBER_TAKEN = 'number-taken'

export const FEWEST_RIVALS = 1

const MOST_ROUNDS = 4

export const ROUND_COUNTS = numbersUpTo(MOST_ROUNDS)

function countSchema(allowed: readonly number[]) {
  return z.number().refine((value) => allowed.includes(value))
}

export const competitionChoicesSchema = z
  .object({
    guests: z.array(numberedJumperSchema).max(MOST_GUESTS),
    rivalCount: z.number(),
    roundCount: countSchema(ROUND_COUNTS),
  })
  .refine(
    ({ guests, rivalCount }) =>
      rivalCountsFor(peopleCountWith(guests.length)).includes(rivalCount),
    { path: ['rivalCount'] },
  )

export type CompetitionChoices = z.infer<typeof competitionChoicesSchema>

export const DEFAULT_CHOICES: CompetitionChoices = {
  guests: [],
  rivalCount: COMPETITION_SETUP.rivalCount,
  roundCount: COMPETITION_SETUP.roundCount,
}

export function choicesSchemaFor(ownNumber: number) {
  return competitionChoicesSchema.superRefine(({ guests }, context) => {
    const takenNumbers = [ownNumber]
    guests.forEach(({ number }, index) => {
      if (takenNumbers.includes(number)) {
        context.addIssue({
          code: 'custom',
          path: ['guests', index, 'number'],
          message: NUMBER_TAKEN,
        })
      }
      takenNumbers.push(number)
    })
  })
}

function numbersUpTo(largest: number): number[] {
  return Array.from({ length: largest }, (_, index) => index + 1)
}

export function peopleCountWith(guestCount: number): number {
  return guestCount + 1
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
  const guests = readGuests(fields.guests)
  const peopleCount = peopleCountWith(guests.length)
  return {
    guests,
    rivalCount: readCount(
      fields.rivalCount,
      rivalCountsFor(peopleCount),
      Math.min(rivalCount, mostRivalsFor(peopleCount)),
    ),
    roundCount: readCount(fields.roundCount, ROUND_COUNTS, roundCount),
  }
}

function readGuests(value: unknown): NumberedJumper[] {
  return Array.isArray(value)
    ? value.slice(0, MOST_GUESTS).map(readNumberedJumper)
    : []
}

function readCount(
  value: unknown,
  allowed: readonly number[],
  defaultCount: number,
): number {
  const parsed = countSchema(allowed).safeParse(value)
  return parsed.success ? parsed.data : defaultCount
}
