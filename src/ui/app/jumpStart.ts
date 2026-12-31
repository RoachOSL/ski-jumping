import type { JumpStart } from '@/competition/competition.ts'
import type { WindSetting } from '@/content/wind.ts'
import { randomSeed } from './randomSeed.ts'

export function drawStart(wind: WindSetting): JumpStart {
  return { wind, seed: randomSeed(), windSeed: randomSeed() }
}

export function restartInSameWind(start: JumpStart): JumpStart {
  return { ...start, seed: randomSeed() }
}
