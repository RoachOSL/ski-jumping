import type { TFunction } from 'i18next'
import { TUNING } from '../content/tuning.ts'
import type { JumpExplanation } from '../simulation/explainJump.ts'
import { isLeanLate, rateError, type FlightPart } from './flightRating.ts'
import { isVisibleLoss } from './metreTiles.ts'

const MILLISECONDS_PER_SECOND = 1000

export function describeTakeOff(
  { takeOffClick: click, metres }: JumpExplanation,
  distanceFormat: Intl.NumberFormat,
  t: TFunction,
): string {
  if (!click) {
    return t('result.noTakeOff')
  }
  const isPerfect = Math.abs(click.error) <= TUNING.perfectTakeOffTimeError
  const costNothing = click.isCounted && !isVisibleLoss(metres.takeOff)
  if (isPerfect || costNothing) {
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
  const hasLoss = isVisibleLoss(explanation.metres[part])
  if (rating.mistake && (hasLoss || rating.grade !== 'slight')) {
    return t(`result.rating.${rating.grade}.${rating.mistake}`)
  }
  const grade = rating.mistake ? 'good' : rating.grade
  const text = t(`result.rating.${grade}`)
  const isLate =
    part === 'position' && hasLoss && isLeanLate(explanation.leanDelay, rating)
  return isLate ? t('result.rating.late', { text }) : text
}
