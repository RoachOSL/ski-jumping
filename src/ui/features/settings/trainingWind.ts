import { drawCompetitionWind } from '@/competition/competitionWind.ts'
import { CALM, WIND_DAYS, type WindSetting } from '@/content/wind.ts'
import type { Random } from '@/simulation/random.ts'
import { drawWindOfDay } from '@/simulation/wind/windDay.ts'

export const COMPETITION_WIND = 'competition'

export type TrainingWind = WindSetting['id'] | typeof COMPETITION_WIND

export const WIND_KINDS: WindSetting['id'][] = [
  CALM.id,
  ...WIND_DAYS.map(({ id }) => id),
]

export const TRAINING_WINDS: TrainingWind[] = [COMPETITION_WIND, ...WIND_KINDS]

export function drawTrainingWind(
  choice: TrainingWind,
  random: Random,
): WindSetting {
  if (choice === COMPETITION_WIND) {
    return drawCompetitionWind(random)
  }
  const day = WIND_DAYS.find(({ id }) => id === choice)
  return day ? drawWindOfDay(day, random) : CALM
}
