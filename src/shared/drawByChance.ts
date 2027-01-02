import type { Random } from './random.ts'

export function drawByChance<Option>(
  options: readonly Option[],
  chanceOf: (option: Option, index: number) => number,
  random: Random,
): Option {
  const possible = options
    .map((option, index) => ({ option, chance: chanceOf(option, index) }))
    .filter(({ chance }) => chance > 0)
  const last = possible.at(-1)
  if (!last) {
    throw new Error('No option has a chance above 0')
  }
  let remaining =
    random() * possible.reduce((sum, { chance }) => sum + chance, 0)
  const drawn = possible.find(({ chance }) => {
    remaining -= chance
    return remaining < 0
  })
  return (drawn ?? last).option
}
