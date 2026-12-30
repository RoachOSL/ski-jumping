export type WindSample = { distance: number; headwind: number }

const MEASUREMENT_PLACES = [
  { share: 0.1, weight: 10 },
  { share: 0.26, weight: 10 },
  { share: 0.42, weight: 20 },
  { share: 0.57, weight: 20 },
  { share: 0.73, weight: 15 },
  { share: 0.89, weight: 15 },
  { share: 1.05, weight: 10 },
]

export function averageHeadwind(samples: WindSample[], kPoint: number): number {
  let weightedSum = 0
  let totalWeight = 0
  for (const place of MEASUREMENT_PLACES) {
    const sample = samples.find(
      (candidate) => candidate.distance >= place.share * kPoint,
    )
    if (sample === undefined) {
      continue
    }
    weightedSum += sample.headwind * place.weight
    totalWeight += place.weight
  }
  return totalWeight === 0 ? 0 : weightedSum / totalWeight
}
