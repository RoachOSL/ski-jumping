import { createElement } from 'react'
import { expect, test } from 'vitest'
import { aCompetition } from '@/test/mothers/competitionMother.ts'
import { renderInLanguage } from '@/test/utils/renderInLanguage.ts'
import { PresentTable } from './PresentTable.tsx'

const competition = aCompetition({ rivalCount: 1 })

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
