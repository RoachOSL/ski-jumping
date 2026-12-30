import type { WindMeasurement } from '../../content/scoring.ts'

export type WindSample = { distance: number; headwind: number }

export function averageHeadwind(
  samples: WindSample[],
  kPoint: number,
  measurements: WindMeasurement[],
): number {
  let weightedSum = 0
  let totalWeight = 0
  for (const measurement of measurements) {
    const sample = samples.find(
      (candidate) => candidate.distance >= measurement.share * kPoint,
    )
    if (sample === undefined) {
      continue
    }
    weightedSum += sample.headwind * measurement.weight
    totalWeight += measurement.weight
  }
  return totalWeight === 0 ? 0 : weightedSum / totalWeight
}
