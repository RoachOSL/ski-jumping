import { drawSeed } from '@/simulation/random.ts'

export function randomSeed(): number {
  return drawSeed(Math.random)
}
