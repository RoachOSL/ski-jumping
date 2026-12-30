import { DEGREE } from '@/simulation/exactMath.ts'
import type { FlightError } from '@/simulation/jump/flightErrors.ts'

export const FLIGHT_PARTS = ['position', 'balance'] as const

export type FlightPart = (typeof FLIGHT_PARTS)[number]

export type FlightMistake =
  'unsteady' | 'swaying' | 'upright' | 'flat' | 'left' | 'right'

export type FlightRating =
  | { grade: 'veryGood' | 'good'; mistake: null }
  | { grade: 'slight' | 'clear' | 'strong'; mistake: FlightMistake }

const LIMITED_GRADES = ['veryGood', 'good', 'slight', 'clear'] as const

const GRADE_LIMITS = {
  position: { veryGood: 1.5, good: 3, slight: 5, clear: 9 },
  balance: { veryGood: 0.1, good: 0.2, slight: 0.3, clear: 0.5 },
}

const LATE_LEAN_DELAY = 0.42

const LIMIT_UNITS = { position: DEGREE, balance: 1 }

const MISTAKES = {
  position: { changing: 'unsteady', positive: 'upright', negative: 'flat' },
  balance: { changing: 'swaying', positive: 'right', negative: 'left' },
} as const

export function rateError(error: FlightError, part: FlightPart): FlightRating {
  const grade = findGrade(error.size, part)
  if (grade === 'veryGood' || grade === 'good') {
    return { grade, mistake: null }
  }
  return { grade, mistake: findMistake(error, part) }
}

function findGrade(size: number, part: FlightPart): FlightRating['grade'] {
  const sizeInUnits = size / LIMIT_UNITS[part]
  return (
    LIMITED_GRADES.find((grade) => sizeInUnits < GRADE_LIMITS[part][grade]) ??
    'strong'
  )
}

function findMistake(
  { mean, size }: FlightError,
  part: FlightPart,
): FlightMistake {
  if (Math.abs(mean) < size / 2) {
    return MISTAKES[part].changing
  }
  return mean > 0 ? MISTAKES[part].positive : MISTAKES[part].negative
}

export function isLeanLate(
  leanDelay: number | null,
  { mistake }: FlightRating,
): boolean {
  return mistake === null && leanDelay !== null && leanDelay > LATE_LEAN_DELAY
}
