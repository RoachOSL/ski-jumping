export type FlightError = { mean: number; size: number }

export const FLIGHT_MOMENTS = ['start', 'middle', 'end'] as const

export type FlightMoment = (typeof FLIGHT_MOMENTS)[number]

export type FlightErrors = Record<FlightMoment | 'whole', FlightError>

export function summarizeErrors(errors: number[]): FlightErrors | null {
  const third = Math.floor(errors.length / FLIGHT_MOMENTS.length)
  if (third === 0) {
    return null
  }
  return {
    whole: summarize(errors),
    start: summarize(errors.slice(0, third)),
    middle: summarize(errors.slice(third, -third)),
    end: summarize(errors.slice(-third)),
  }
}

function summarize(errors: number[]): FlightError {
  const meanSquare = meanOf(errors.map((error) => error * error))
  return { mean: meanOf(errors), size: Math.sqrt(meanSquare) }
}

export function meanOf(values: number[]): number {
  return values.reduce((total, value) => total + value, 0) / values.length
}
