import { createElement } from 'react'
import { expect, test } from 'vitest'
import { renderInLanguage } from '@/test/utils/renderInLanguage.ts'
import type { BestJump } from '@/ui/shared/utils/bestJumps.ts'
import { BestFreeJumps } from './BestFreeJumps.tsx'

const JUMPS: BestJump[] = [
  { id: 2, distance: 128, points: 129.4, wind: 'light' },
  { id: 1, distance: 130, points: 121, wind: 'tailwind' },
]

test.each([
  { name: 'no wind', averageHeadwind: 0, length: '129.0 m' },
  { name: 'a headwind', averageHeadwind: 1, length: '133.0 m' },
  { name: 'a tailwind', averageHeadwind: -2, length: '120.0 m' },
])(
  'a better result needs about $length in $name',
  async ({ averageHeadwind, length }) => {
    const panel = await renderInLanguage(
      'en',
      createElement(BestFreeJumps, { jumps: JUMPS, averageHeadwind }),
    )

    expect(panel).toContain(`>${length}</strong>`)
  },
)

test('a weaker best result needs a shorter jump', async () => {
  const panel = await renderInLanguage(
    'en',
    createElement(BestFreeJumps, {
      jumps: [{ id: 1, distance: 118, points: 111.4, wind: 'light' }],
      averageHeadwind: 0,
    }),
  )

  expect(panel).toContain('>119.0 m</strong>')
})

test('before the first jump there is no length to beat', async () => {
  const panel = await renderInLanguage(
    'en',
    createElement(BestFreeJumps, { jumps: [], averageHeadwind: 0 }),
  )

  expect(panel).toContain('Your jumps will appear here.')
  expect(panel).not.toContain('</strong>')
})

test.each([
  { name: 'no jump', jumps: [], emptyPlaces: 5 },
  { name: 'two jumps', jumps: JUMPS, emptyPlaces: 3 },
])(
  'after $name $emptyPlaces of the five places are empty',
  async ({ jumps, emptyPlaces }) => {
    const panel = await renderInLanguage(
      'en',
      createElement(BestFreeJumps, { jumps, averageHeadwind: 0 }),
    )

    expect(panel.match(/<li/g)).toHaveLength(5)
    expect(panel.match(/<li aria-hidden="true"/g)).toHaveLength(emptyPlaces)
  },
)

test('no length is shown when any landed jump would be better', async () => {
  const panel = await renderInLanguage(
    'en',
    createElement(BestFreeJumps, {
      jumps: [{ id: 1, distance: 60, points: 45, wind: 'light' }],
      averageHeadwind: 0,
    }),
  )

  expect(panel).not.toContain('</strong>')
})
