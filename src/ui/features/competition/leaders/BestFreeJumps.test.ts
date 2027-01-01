import { createElement } from 'react'
import { expect, test } from 'vitest'
import { renderInLanguage } from '@/test/utils/renderInLanguage.ts'
import type { BestJump } from '@/ui/shared/utils/bestJumps.ts'
import { BestFreeJumps } from './BestFreeJumps.tsx'

const JUMPS: BestJump[] = [
  { id: 2, distance: 128, points: 129.4, wind: 'light' },
  { id: 1, distance: 130, points: 121, wind: 'tailwind' },
]

test('before the first jump the list says that it is empty', async () => {
  const panel = await renderInLanguage(
    'en',
    createElement(BestFreeJumps, { jumps: [] }),
  )

  expect(panel).toContain('Your jumps will appear here.')
})

test.each([
  { name: 'no jump', jumps: [], emptyPlaces: 5 },
  { name: 'two jumps', jumps: JUMPS, emptyPlaces: 3 },
])(
  'after $name $emptyPlaces of the five places are empty',
  async ({ jumps, emptyPlaces }) => {
    const panel = await renderInLanguage(
      'en',
      createElement(BestFreeJumps, { jumps }),
    )

    expect(panel.match(/<li/g)).toHaveLength(5)
    expect(panel.match(/<li aria-hidden="true"/g)).toHaveLength(emptyPlaces)
  },
)
