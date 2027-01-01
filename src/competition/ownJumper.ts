import { z } from 'zod'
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
