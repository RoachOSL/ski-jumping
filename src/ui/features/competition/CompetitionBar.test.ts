import { createElement } from 'react'
import { expect, test } from 'vitest'
import type { JumpResult } from '@/simulation/jump/jump.ts'
import type { JumpScore } from '@/competition/scoreJump.ts'
import { PLAYER, RIVALS } from '@/content/competition.ts'
import { CompetitionBar } from './CompetitionBar.tsx'
import { renderInLanguage } from '@/test/utils/renderInLanguage.ts'

const RESULT: Pick<JumpResult, 'distance' | 'landingStyle'> = {
  distance: 128.5,
  landingStyle: 'telemark',
}

const SCORE: JumpScore = {
  marks: [],
  judgesPoints: 54.5,
  distancePoints: 75.3,
  windPoints: 0,
  total: 129.8,
}

test.each([
  {
    language: 'en',
    texts: ['128.5 m', '75.3', '54.5', '129.8', 'Place 1'],
  },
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
        athlete: PLAYER,
        result: RESULT,
        score: SCORE,
        place: 1,
        isRecord: false,
      }),
    )

    const visibleText = bar.replace(/<[^>]+>/g, '')
    texts.forEach((text) => expect(visibleText).toContain(text))
  },
)

test.each([
  { language: 'en', windPoints: -7.4, text: '-7.4' },
  { language: 'en', windPoints: 8.1, text: '+8.1' },
  { language: 'pl', windPoints: 8.1, text: '+8,1' },
  { language: 'en', windPoints: 0, text: '0.0' },
] as const)(
  'shows $windPoints points for the wind as $text in $language',
  async ({ language, windPoints, text }) => {
    const bar = await renderInLanguage(
      language,
      createElement(CompetitionBar, {
        athlete: PLAYER,
        result: RESULT,
        score: { ...SCORE, windPoints },
        place: 1,
        isRecord: false,
      }),
    )

    expect(bar).toContain(`>${text}</dd>`)
  },
)

test.each(RIVALS.slice(0, 1))('names the rival $name', async (rival) => {
  const bar = await renderInLanguage(
    'en',
    createElement(CompetitionBar, {
      athlete: rival,
      result: RESULT,
      score: SCORE,
      place: 1,
      isRecord: false,
    }),
  )

  expect(bar).toContain(rival.name)
})

test('the number of the place has a visible label', async () => {
  const bar = await renderInLanguage(
    'en',
    createElement(CompetitionBar, {
      athlete: PLAYER,
      result: RESULT,
      score: SCORE,
      place: 1,
      isRecord: false,
    }),
  )

  expect(bar).toMatch(/<span aria-hidden="true"[^>]*>Place<\/span>/)
})

test('a jump without rivals shows no place', async () => {
  const bar = await renderInLanguage(
    'en',
    createElement(CompetitionBar, {
      athlete: PLAYER,
      result: RESULT,
      score: SCORE,
      place: null,
      isRecord: false,
    }),
  )

  expect(bar).not.toContain('Place')
})

const TAGS = ['Fall', 'New longest jump']

test.each([
  {
    name: 'a landed jump without a record',
    landingStyle: 'telemark',
    isRecord: false,
    tags: [],
  },
  {
    name: 'a record',
    landingStyle: 'telemark',
    isRecord: true,
    tags: ['New longest jump'],
  },
  {
    name: 'a fall',
    landingStyle: 'fall',
    isRecord: false,
    tags: ['Fall'],
  },
] as const)(
  '$name shows the tags $tags',
  async ({ landingStyle, isRecord, tags }) => {
    const bar = await renderInLanguage(
      'en',
      createElement(CompetitionBar, {
        athlete: PLAYER,
        result: { ...RESULT, landingStyle },
        score: SCORE,
        place: 1,
        isRecord,
      }),
    )

    expect(TAGS.filter((tag) => bar.includes(tag))).toEqual(tags)
  },
)
