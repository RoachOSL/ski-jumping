import { createElement } from 'react'
import { expect, test } from 'vitest'
import type { JumpResult } from '../simulation/jump.ts'
import type { CompetitionScore } from './competitionScore.ts'
import { CompetitionBar } from './CompetitionBar.tsx'
import { renderInLanguage } from './renderInLanguage.ts'

const RESULT: Pick<JumpResult, 'distance' | 'landingStyle'> = {
  distance: 128.5,
  landingStyle: 'telemark',
}

const SCORE: CompetitionScore = {
  marks: [],
  judgesPoints: 54.5,
  distancePoints: 75.3,
  total: 129.8,
  place: 1,
}

test.each([
  { language: 'en', texts: ['128.5 m', '75.3', '54.5', '129.8', 'Place 1'] },
  {
    language: 'pl',
    texts: ['128,5 m', '75,3', '54,5', '129,8', 'Miejsce 1'],
  },
] as const)(
  'shows the length and the points in $language',
  async ({ language, texts }) => {
    const bar = await renderInLanguage(
      language,
      createElement(CompetitionBar, {
        result: RESULT,
        score: SCORE,
        isRecord: false,
      }),
    )

    const visibleText = bar.replace(/<[^>]+>/g, '')
    texts.forEach((text) => expect(visibleText).toContain(text))
  },
)

test.each([
  {
    name: 'a landed jump without a record',
    landingStyle: 'telemark',
    isRecord: false,
    flags: [false, false],
  },
  {
    name: 'a record',
    landingStyle: 'telemark',
    isRecord: true,
    flags: [false, true],
  },
  {
    name: 'a fall',
    landingStyle: 'fall',
    isRecord: false,
    flags: [true, false],
  },
] as const)('$name', async ({ landingStyle, isRecord, flags }) => {
  const bar = await renderInLanguage(
    'en',
    createElement(CompetitionBar, {
      result: { ...RESULT, landingStyle },
      score: SCORE,
      isRecord,
    }),
  )

  expect([bar.includes('Fall'), bar.includes('New longest jump')]).toEqual(
    flags,
  )
})
