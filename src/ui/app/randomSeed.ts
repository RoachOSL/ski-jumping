import { drawSeed } from '@/shared/random.ts'

export function randomSeed(): number {
  return drawSeed(Math.random)
}
