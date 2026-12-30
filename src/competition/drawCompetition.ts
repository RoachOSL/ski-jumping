import {
  COUNTRIES,
  JUDGE_COUNT,
  type CountryCode,
} from '../content/competition.ts'
import type { WindSetting } from '../content/wind.ts'
import type { Random } from '../simulation/random.ts'
import { drawJudges } from '../simulation/scoring/drawJudges.ts'
import { drawCompetitionWind } from './competitionWind.ts'

export type DrawnCompetition = { wind: WindSetting; judges: CountryCode[] }

export function drawCompetition(random: Random): DrawnCompetition {
  const wind = drawCompetitionWind(random)
  return { wind, judges: drawJudges(COUNTRIES, JUDGE_COUNT, random) }
}
