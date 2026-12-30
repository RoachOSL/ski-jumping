import type { TFunction } from 'i18next'
import { TUNING } from '../content/tuning.ts'
import type {
  ExplainedClick,
  JumpExplanation,
} from '../simulation/explainJump.ts'
import { isLeanLate, rateError, type FlightPart } from './flightRating.ts'

const MILLISECONDS_PER_SECOND = 1000

export function describeTakeOff(
  click: ExplainedClick | null,
  distanceFormat: Intl.NumberFormat,
  t: TFunction,
): string {
  if (!click) {
    return t('result.noTakeOff')
  }
  if (Math.abs(click.error) <= TUNING.perfectTakeOffTimeError) {
    return t('result.onTime')
  }
  const timing = click.error < 0 ? 'early' : 'late'
  const text = t(`result.${timing}`, {
    metres: distanceFormat.format(Math.abs(click.x)),
    milliseconds: Math.round(Math.abs(click.error) * MILLISECONDS_PER_SECOND),
  })
  return click.isCounted ? text : t('result.withoutPush', { text })
}

export function describeFlightPart(
  explanation: JumpExplanation,
  part: FlightPart,
  t: TFunction,
): string {
  const errors = explanation[part]
  if (!errors) {
    return t('result.notRated')
  }
  const rating = rateError(errors.whole, part)
  if (rating.mistake) {
    return t(`result.rating.${rating.grade}.${rating.mistake}`)
  }
  const text = t(`result.rating.${rating.grade}`)
  return part === 'position' && isLeanLate(explanation.leanDelay, rating)
    ? t('result.rating.late', { text })
    : text
}
