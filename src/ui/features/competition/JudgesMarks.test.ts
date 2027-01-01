import { createElement } from 'react'
import { expect, test } from 'vitest'
import type { CountryCode } from '@/content/competition.ts'
import type { JudgedMark } from '@/simulation/scoring/scoring.ts'
import { renderInLanguage } from '@/test/utils/renderInLanguage.ts'
import { JudgesMarks } from './JudgesMarks.tsx'

const MARKS: JudgedMark[] = [
  { mark: 18, isCounted: true },
  { mark: 18.5, isCounted: true },
  { mark: 18, isCounted: true },
  { mark: 17.5, isCounted: false },
  { mark: 18.5, isCounted: false },
]

const JUDGES: CountryCode[] = ['JPN', 'POL', 'SUI', 'CZE', 'ITA']
const COUNTRIES = ['Japan', 'Poland', 'Switzerland', 'Czechia', 'Italy']

function renderMarks(language: 'en' | 'pl') {
  return renderInLanguage(
    language,
    createElement(JudgesMarks, { judges: JUDGES, marks: MARKS }),
  )
}

test.each([
  { language: 'en', texts: ['18.0', '17.5'] },
  { language: 'pl', texts: ['18,0', '17,5'] },
] as const)('shows the marks in $language', async ({ language, texts }) => {
  const markup = await renderMarks(language)

  texts.forEach((text) => expect(markup).toContain(text))
})

test('says which marks do not count', async () => {
  const markup = await renderMarks('en')

  expect(markup.split('not counted').length - 1).toBe(2)
})

test('shows the countries of the drawn judges in their order', async () => {
  const markup = await renderMarks('en')
  const names = [...markup.matchAll(/aria-label="(\w+)"/g)]

  expect(names.map(([, name]) => name)).toEqual(COUNTRIES)
})
