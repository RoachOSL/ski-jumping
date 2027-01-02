import { expect, test } from 'vitest'
import { ROUND_COUNTS } from '@/competition/competitionChoices.ts'
import { en } from '@/ui/i18n/en.ts'
import { pl } from '@/ui/i18n/pl.ts'
import { roundNameKey } from './roundNameKey.ts'

test.each([
  {
    language: 'English',
    names: en.roundName,
    expected: ['Round 1', 'Round 2', 'Round 3', 'Round 4'],
  },
  {
    language: 'Polish',
    names: pl.roundName,
    expected: [
      'Pierwsza seria',
      'Druga seria',
      'Trzecia seria',
      'Czwarta seria',
    ],
  },
])('the $language names follow the order of the rounds', (data) => {
  const names = ROUND_COUNTS.map((round) => data.names[roundNameKey(round)])

  expect(names).toEqual(data.expected)
})

test('a round that cannot be chosen has no name', () => {
  expect(() => roundNameKey(ROUND_COUNTS.length + 1)).toThrow('5')
})
