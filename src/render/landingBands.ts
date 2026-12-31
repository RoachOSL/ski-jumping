import type { Hill } from '../simulation/jump/hill.ts'

export type LandingBand = { from: number; to: number }

export function landingBands({
  kPoint,
  hillSize,
  fallLineDistance,
}: Pick<Hill, 'kPoint' | 'hillSize' | 'fallLineDistance'>): Record<
  'blue' | 'red' | 'green',
  LandingBand
> {
  const length = hillSize - kPoint
  return {
    blue: { from: kPoint - length, to: kPoint },
    red: { from: kPoint, to: hillSize },
    green: { from: fallLineDistance - length, to: fallLineDistance },
  }
}
