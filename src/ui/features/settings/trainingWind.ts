import { CALM, WIND_DAYS, type WindSetting } from '@/content/wind.ts'
import type { Random } from '@/simulation/random.ts'
import { drawWindOfDay } from '@/simulation/wind/windDay.ts'

export const TRAINING_WINDS: WindSetting['id'][] = [
  CALM.id,
  ...WIND_DAYS.map(({ id }) => id),
]

export function drawTrainingWind(
  id: WindSetting['id'],
  random: Random,
): WindSetting {
  const day = WIND_DAYS.find((day) => day.id === id)
  return day ? drawWindOfDay(day, random) : CALM
}
