import { z } from 'zod'
import type { Jumper } from '../content/competition.ts'
import { fieldsOf, jumperSchema, readJumper } from './competitionChoices.ts'

export const LARGEST_JUMPER_NUMBER = 99

export const DEFAULT_JUMPER_NUMBER = 1

function isJumperNumber(value: number): boolean {
  return (
    Number.isInteger(value) &&
    value >= DEFAULT_JUMPER_NUMBER &&
    value <= LARGEST_JUMPER_NUMBER
  )
}

const numberSchema = z.number().refine(isJumperNumber)

export const ownJumperSchema = jumperSchema.extend({
  number: numberSchema,
})

export type OwnJumper = z.infer<typeof ownJumperSchema>

export function readOwnJumper(value: unknown): OwnJumper {
  const fields = fieldsOf(value)
  return {
    ...readJumper(value),
    number: readNumber(fields.number),
  }
}

function readNumber(value: unknown): number {
  const parsed = numberSchema.safeParse(value)
  return parsed.success ? parsed.data : DEFAULT_JUMPER_NUMBER
}

export function replaceJumper(
  jumpers: readonly Jumper[],
  replaced: Jumper,
  { firstName, lastName, country }: Jumper,
): Jumper[] {
  const place = jumpers.findIndex((jumper) => isSameJumper(jumper, replaced))
  return jumpers.map((jumper, index) =>
    index === place ? { firstName, lastName, country } : jumper,
  )
}

function isSameJumper(jumper: Jumper, otherJumper: Jumper): boolean {
  return (
    jumper.firstName === otherJumper.firstName &&
    jumper.lastName === otherJumper.lastName &&
    jumper.country === otherJumper.country
  )
}
