import { createElement } from 'react'
import { expect, test } from 'vitest'
import { createCompetition } from '@/competition/competition.ts'
import { COMPETITION_SETUP } from '@/content/competition.ts'
import { renderInLanguage } from '@/test/renderInLanguage.ts'
import { PresentTable } from './PresentTable.tsx'

const competition = createCompetition(1, {
  ...COMPETITION_SETUP,
  rivalCount: 1,
})

test('shows the Polish title before the first jump', async () => {
  const html = await renderInLanguage(
    'pl',
    createElement(PresentTable, { competition, hasJustJumped: false }),
  )

  expect(html).toContain('Seria 1: aktualna tabela')
})

test('shows an en dash as the place of a waiting athlete', async () => {
  const html = await renderInLanguage(
    'en',
    createElement(PresentTable, { competition, hasJustJumped: false }),
  )
  const body = html.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? ''
  const [row] = body.match(/<tr[\s\S]*?<\/tr>/g) ?? []
  const firstCell = row?.match(/<td[^>]*>([\s\S]*?)<\/td>/)?.[1]

  expect(firstCell).toBe('–')
})
