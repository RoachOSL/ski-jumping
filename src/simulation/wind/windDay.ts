import type { WindDay, WindSetting } from '../../content/wind.ts'
import { cosine, DEGREE, mix, sine } from '../../shared/exactMath.ts'
import type { Random } from '../../shared/random.ts'

export function drawWindOfDay(day: WindDay, random: Random): WindSetting {
  const speed = mix(day.speed.from, day.speed.to, random())
  const degrees = mix(
    day.degreesFromFront.from,
    day.degreesFromFront.to,
    random(),
  )
  const side = random() < 0.5 ? 1 : -1
  const angle = degrees * DEGREE
  return {
    id: day.id,
    headwind: speed * cosine(angle),
    crosswind: side * speed * sine(angle),
    driftStrength: day.driftStrength,
    gustStrength: day.gustStrength,
  }
}
