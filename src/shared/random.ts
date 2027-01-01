import { PI, sine } from './exactMath.ts'

export type Random = () => number

const SEED_COUNT = 4294967296

export function createRandom(seed: number): Random {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let mixed = Math.imul(state ^ (state >>> 15), state | 1)
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)
    return ((mixed ^ (mixed >>> 14)) >>> 0) / SEED_COUNT
  }
}

const SLOW_WAVE = { share: 0.5, speed: 1.3 }
const MIDDLE_WAVE = { share: 0.3, speed: 2.9 }
const FAST_WAVE = { share: 0.2, speed: 5.3 }

export type Oscillation = (time: number) => number

export function createOscillation(random: Random): Oscillation {
  const slowPhase = random() * 2 * PI
  const middlePhase = random() * 2 * PI
  const fastPhase = random() * 2 * PI
  return (time) =>
    SLOW_WAVE.share * sine(SLOW_WAVE.speed * time + slowPhase) +
    MIDDLE_WAVE.share * sine(MIDDLE_WAVE.speed * time + middlePhase) +
    FAST_WAVE.share * sine(FAST_WAVE.speed * time + fastPhase)
}

export function drawSeed(random: Random): number {
  return Math.floor(random() * SEED_COUNT)
}
