import { expect, test } from 'vitest'
import { DEGREE } from '@/simulation/exactMath.ts'
import type {
  FlightError,
  FlightErrors,
} from '@/simulation/jump/flightErrors.ts'
import { chooseFlightTip } from './flightTip.ts'

const NO_ERROR: FlightError = { mean: 0, size: 0 }
const UPRIGHT = steadyError(6 * DEGREE)
const FLAT = steadyError(-6 * DEGREE)
const RIGHT = steadyError(0.6)
const LEFT = steadyError(-0.6)

function steadyError(mean: number): FlightError {
  return { mean, size: Math.abs(mean) }
}

function errorsOf(moments: Partial<FlightErrors>): FlightErrors {
  const start = moments.start ?? NO_ERROR
  const middle = moments.middle ?? NO_ERROR
  const end = moments.end ?? NO_ERROR
  return {
    start,
    middle,
    end,
    whole: {
      mean: (start.mean + middle.mean + end.mean) / 3,
      size: Math.sqrt((start.size ** 2 + middle.size ** 2 + end.size ** 2) / 3),
    },
  }
}

function tipFor({
  positionMetres = 0,
  balanceMetres = 0,
  position = errorsOf({ start: UPRIGHT }),
  balance = errorsOf({ end: LEFT }),
  headwind = 0,
}: {
  positionMetres?: number
  balanceMetres?: number
  position?: FlightErrors | null
  balance?: FlightErrors | null
  headwind?: number
}) {
  const metres = { position: positionMetres, balance: balanceMetres }
  const flightWind = [{ distance: 50, headwind }]
  return chooseFlightTip({ metres, position, balance, flightWind }, 'telemark')
}

test.each([
  { errors: { start: UPRIGHT }, moment: 'start', mistake: 'upright' },
  { errors: { middle: FLAT }, moment: 'middle', mistake: 'flat' },
  { errors: { end: UPRIGHT }, moment: 'end', mistake: 'upright' },
])(
  'tells that the position was too $mistake at the $moment',
  ({ errors, moment, mistake }) => {
    const position = errorsOf(errors)
    expect(tipFor({ positionMetres: -5, position })).toEqual({
      moment,
      mistake,
    })
  },
)

test.each([
  { errors: { middle: RIGHT }, moment: 'middle', mistake: 'right' },
  { errors: { end: LEFT }, moment: 'end', mistake: 'left' },
])(
  'tells about a lean to the $mistake at the $moment',
  ({ errors, moment, mistake }) => {
    const balance = errorsOf(errors)
    expect(tipFor({ balanceMetres: -5, balance })).toEqual({ moment, mistake })
  },
)

test.each([
  { positionMetres: -3, balanceMetres: -2, mistake: 'upright' },
  { positionMetres: -2, balanceMetres: -3, mistake: 'left' },
  { positionMetres: -2, balanceMetres: -2, mistake: 'upright' },
  { positionMetres: 3, balanceMetres: -2, mistake: 'left' },
  { positionMetres: -1, balanceMetres: 0, mistake: 'upright' },
])(
  'chooses $mistake for $positionMetres m of position and $balanceMetres m of balance',
  ({ positionMetres, balanceMetres, mistake }) => {
    expect(tipFor({ positionMetres, balanceMetres })).toMatchObject({
      mistake,
    })
  },
)

test.each([
  ['a loss under a metre', { positionMetres: -0.9 }],
  ['a flight that was not rated', { position: null }],
  [
    'the same mistake in the whole flight',
    { position: errorsOf({ start: UPRIGHT, middle: UPRIGHT, end: UPRIGHT }) },
  ],
  [
    'two equally bad moments',
    { position: errorsOf({ start: UPRIGHT, end: UPRIGHT }) },
  ],
  [
    'a position that kept changing',
    { position: errorsOf({ start: { mean: 0, size: UPRIGHT.size } }) },
  ],
  [
    'a small mistake',
    { position: errorsOf({ start: steadyError(2.9 * DEGREE) }) },
  ],
])('gives no tip for %s', (_, jump) => {
  expect(tipFor({ positionMetres: -5, ...jump })).toBeNull()
})

test.each([
  { restDegrees: 3.9, isTold: true },
  { restDegrees: 4.2, isTold: false },
])(
  'compares 6° at the start with $restDegrees° later',
  ({ restDegrees, isTold }) => {
    const rest = steadyError(restDegrees * DEGREE)
    const position = errorsOf({ start: UPRIGHT, middle: rest, end: rest })
    expect(tipFor({ positionMetres: -5, position }) !== null).toBe(isTold)
  },
)

function wholeFlight(degrees: number): FlightErrors {
  const error = steadyError(degrees * DEGREE)
  return errorsOf({ start: error, middle: error, end: error })
}

test.each([
  { name: 'too upright', headwind: 1.5, degrees: 3.8, ignoredWind: 'headwind' },
  { name: 'too flat', headwind: -1, degrees: -2.5, ignoredWind: 'tailwind' },
])(
  'tells a jumper who was $name about the ignored $ignoredWind',
  ({ headwind, degrees, ignoredWind }) => {
    const position = wholeFlight(degrees)
    expect(tipFor({ positionMetres: -5, position, headwind })).toEqual({
      ignoredWind,
    })
  },
)

test.each([
  { name: 'too flat in a headwind', headwind: 1.5, degrees: -3.8 },
  { name: 'too upright in a tailwind', headwind: -1, degrees: 2.5 },
  { name: 'far too upright in a light wind', headwind: 0.6, degrees: 12 },
  { name: 'following most of a headwind', headwind: 1.5, degrees: 1.5 },
  { name: 'in a very good position', headwind: -0.6, degrees: -1.4 },
])('does not blame the wind when the jumper was $name', (jump) => {
  const position = wholeFlight(jump.degrees)
  expect(
    tipFor({ positionMetres: -5, position, headwind: jump.headwind }),
  ).toBeNull()
})

test.each([
  { degrees: 8, tip: { ignoredWind: 'headwind' } },
  { degrees: 8.6, tip: null },
])(
  'compares $degrees° too upright with the 2.5° of a headwind of 1 m/s',
  ({ degrees, tip }) => {
    const position = wholeFlight(degrees)
    expect(tipFor({ positionMetres: -5, position, headwind: 1 })).toEqual(tip)
  },
)

test.each([
  { wind: 'headwind', headwind: 0.5, error: UPRIGHT, mistake: 'upright' },
  { wind: 'tailwind', headwind: -0.5, error: FLAT, mistake: 'flat' },
])(
  'names the moment and not the $wind when only the start was too $mistake',
  ({ headwind, error, mistake }) => {
    const position = errorsOf({ start: error })
    expect(tipFor({ positionMetres: -5, position, headwind })).toEqual({
      moment: 'start',
      mistake,
    })
  },
)

test('gives no tip after a fall', () => {
  const explanation = {
    metres: { position: -5, balance: 0 },
    position: errorsOf({ start: UPRIGHT }),
    balance: errorsOf({}),
    flightWind: [],
  }

  expect(chooseFlightTip(explanation, 'fall')).toBeNull()
})
