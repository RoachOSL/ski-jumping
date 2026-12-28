import { PI, sine } from './exactMath.ts'

export type Random = () => number

export function createRandom(seed: number): Random {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let mixed = Math.imul(state ^ (state >>> 15), state | 1)
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

export type Oscillation = (time: number) => number

export function createOscillation(random: Random): Oscillation {
  const slowPhase = random() * 2 * PI
  const middlePhase = random() * 2 * PI
  const fastPhase = random() * 2 * PI
  return (time) =>
    0.5 * sine(1.3 * time + slowPhase) +
    0.3 * sine(2.9 * time + middlePhase) +
    0.2 * sine(5.3 * time + fastPhase)
}
