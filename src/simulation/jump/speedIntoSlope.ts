import { vectorLength } from '../../shared/exactMath.ts'

export function speedIntoSlope(
  velocityX: number,
  velocityY: number,
  slope: number,
): number {
  return (velocityX * slope - velocityY) / vectorLength(1, slope)
}
