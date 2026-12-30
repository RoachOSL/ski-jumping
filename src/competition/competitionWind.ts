import { COMPETITION_DAY_CHANCES } from '../content/competitionWind.ts'
import { CALM, WIND_DAYS, type WindSetting } from '../content/wind.ts'
import type { Random } from '../simulation/random.ts'
import { drawWindOfDay } from '../simulation/wind/windDay.ts'

export function drawCompetitionWind(random: Random): WindSetting {
  const total = WIND_DAYS.reduce(
    (sum, day) => sum + COMPETITION_DAY_CHANCES[day.id],
    0,
  )
  const drawn = random() * total
  let sum = 0
  for (const day of WIND_DAYS) {
    sum += COMPETITION_DAY_CHANCES[day.id]
    if (sum > drawn) {
      return drawWindOfDay(day, random)
    }
  }
  return CALM
}
