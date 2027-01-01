import { createElement } from 'react'
import { expect, test } from 'vitest'
import { PLAYER } from '@/content/competition.ts'
import { bodyRows } from '@/test/utils/bodyRows.ts'
import { renderInLanguage } from '@/test/utils/renderInLanguage.ts'
import type { BestJump } from '@/ui/shared/utils/bestJumps.ts'
import { BestOwnJumps } from './BestOwnJumps.tsx'

const JUMPS: BestJump[] = [
  { id: 1, distance: 128, points: 129.4, wind: 'light' },
  { id: 2, distance: 129.5, points: 121, wind: 'tailwind' },
]

test('before the first jump the list says that it is empty', async () => {
  const html = await renderInLanguage(
    'en',
    createElement(BestOwnJumps, {
      jumps: [],
      lastPlace: null,
      athlete: PLAYER,
    }),
  )

  expect(html).toContain('Your jumps will appear here.')
})

test('highlights the second row when the last jump is second', async () => {
  const html = await renderInLanguage(
    'en',
    createElement(BestOwnJumps, {
      jumps: JUMPS,
      lastPlace: 2,
      athlete: PLAYER,
    }),
  )
  const markedRows = bodyRows(html).filter((row) =>
    row.includes('aria-current="true"'),
  )

  expect(markedRows).toHaveLength(1)
  expect(markedRows[0]).toContain('129.5 m')
  expect(html.split('aria-current="true"')).toHaveLength(2)
})

test('marks no row when the last jump was a fall', async () => {
  const html = await renderInLanguage(
    'en',
    createElement(BestOwnJumps, {
      jumps: JUMPS,
      lastPlace: null,
      athlete: PLAYER,
    }),
  )

  expect(html).not.toContain('aria-current')
})
