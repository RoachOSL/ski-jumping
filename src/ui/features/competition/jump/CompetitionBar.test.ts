import { createElement } from 'react'
import { expect, test } from 'vitest'
import type { JumpResult } from '@/simulation/jump/jump.ts'
import type { JumpScore } from '@/competition/scoreJump.ts'
import { PLAYER } from '@/content/competition.ts'
import { RIVALS } from '@/content/rivals.ts'
import { CompetitionBar, type CompetitionBarProps } from './CompetitionBar.tsx'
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

const BAR: CompetitionBarProps = {
  athlete: PLAYER,
  number: 7,
  result: RESULT,
  score: SCORE,
  place: 1,
  isRecord: false,
  isWatched: false,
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
      createElement(CompetitionBar, { ...BAR }),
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
        ...BAR,
        score: { ...SCORE, windPoints },
      }),
    )

    expect(bar).toContain(`>${text}</dd>`)
  },
)

test.each(RIVALS.slice(0, 1))('names the rival $name', async (rival) => {
  const bar = await renderInLanguage(
    'en',
    createElement(CompetitionBar, { ...BAR, athlete: rival }),
  )

  expect(bar).toContain(rival.name)
})

test('the number of the place has a visible label', async () => {
  const bar = await renderInLanguage(
    'en',
    createElement(CompetitionBar, { ...BAR }),
  )

  expect(bar).toMatch(/<span aria-hidden="true"[^>]*>Place<\/span>/)
})

test('a jump that has no place shows a dash', async () => {
  const bar = await renderInLanguage(
    'en',
    createElement(CompetitionBar, { ...BAR, place: null }),
  )

  expect(bar).toMatch(/Place<\/span><span[^>]*>–<\/span>/)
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
        ...BAR,
        result: { ...RESULT, landingStyle },
        isRecord,
      }),
    )

    expect(TAGS.filter((tag) => bar.includes(tag))).toEqual(tags)
  },
)
