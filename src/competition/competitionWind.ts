import { COMPETITION_DAY_CHANCES } from '../content/competitionWind.ts'
import { WIND_DAYS, type WindSetting } from '../content/wind.ts'
import { drawByChance } from '../shared/drawByChance.ts'
import type { Random } from '../shared/random.ts'
import { drawWindOfDay } from '../simulation/wind/windDay.ts'

export function drawCompetitionWind(random: Random): WindSetting {
  const day = drawByChance(
    WIND_DAYS,
    (day) => COMPETITION_DAY_CHANCES[day.id],
    random,
  )
  return drawWindOfDay(day, random)
}
