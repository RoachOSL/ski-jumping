import { z } from 'zod'
import {
  COUNTRIES,
  DEFAULT_JUMPER,
  DEFAULT_JUMPER_NUMBER,
  type Jumper,
  type NumberedJumper,
} from '../content/competition.ts'

export const LONGEST_NAME = 16

export const LARGEST_JUMPER_NUMBER = 99

const nameSchema = z.string().trim().min(1).max(LONGEST_NAME)

const countrySchema = z.enum(COUNTRIES)

function isJumperNumber(value: number): boolean {
  return (
    Number.isInteger(value) &&
    value >= DEFAULT_JUMPER_NUMBER &&
    value <= LARGEST_JUMPER_NUMBER
  )
}

const numberSchema = z.number().refine(isJumperNumber)

const jumperSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  country: countrySchema,
})

export const numberedJumperSchema = jumperSchema.extend({
  number: numberSchema,
})

export function readJumper(value: unknown): Jumper {
  const fields = fieldsOf(value)
  return {
    firstName: readName(fields.firstName, DEFAULT_JUMPER.firstName),
    lastName: readName(fields.lastName, DEFAULT_JUMPER.lastName),
    country: readCountry(fields.country),
  }
}

export function readNumberedJumper(value: unknown): NumberedJumper {
  const fields = fieldsOf(value)
  return {
    ...readJumper(value),
    number: readNumber(fields.number),
  }
}

export function lowestFreeNumber(takenNumbers: readonly number[]): number {
  let number = DEFAULT_JUMPER_NUMBER
  while (takenNumbers.includes(number)) {
    number += 1
  }
  return number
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

function readNumber(value: unknown): number {
  const parsed = numberSchema.safeParse(value)
  return parsed.success ? parsed.data : DEFAULT_JUMPER_NUMBER
}
