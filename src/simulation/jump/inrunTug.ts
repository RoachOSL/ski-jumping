import type { Tuning } from '../../content/tuning.ts'
import { mix } from '../../shared/exactMath.ts'
import type { Oscillation, Random } from '../../shared/random.ts'

export function createInrunTug(random: Random, tuning: Tuning): Oscillation {
  const happens = random() < tuning.inrunTugChance
  const direction = random() < 0.5 ? -1 : 1
  const strength = mix(
    tuning.weakestInrunTugShare,
    tuning.strongestInrunTugShare,
    random(),
  )
  const strongestAt = mix(
    tuning.earliestInrunTugTime,
    tuning.latestInrunTugTime,
    random(),
  )
  if (!happens) {
    return () => 0
  }
  return (time) => {
    const distance =
      Math.abs(time - strongestAt) / (tuning.inrunTugDuration / 2)
    const closeness = Math.max(0, 1 - distance * distance)
    return direction * strength * closeness * closeness
  }
}
