import type { Random } from '../../shared/random.ts'

export function drawJudges<Country>(
  countries: readonly Country[],
  judgeCount: number,
  random: Random,
): Country[] {
  const remaining = [...countries]
  return Array.from({ length: judgeCount }, () =>
    remaining.splice(Math.floor(random() * remaining.length), 1),
  ).flat()
}
