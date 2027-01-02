import { createElement } from 'react'
import { expect, test } from 'vitest'
import {
  aCompetition,
  aCompetitionJump,
} from '@/test/mothers/competitionMother.ts'
import { renderInLanguage } from '@/test/utils/renderInLanguage.ts'
import { RoundResult } from './RoundResult.tsx'

function playedRounds(roundCount: number) {
  const jumps = Array.from({ length: roundCount }, (_, index) =>
    aCompetitionJump({ round: index + 1 }),
  )
  return aCompetition({ rivalCount: 0, roundCount: 2, jumps })
}

test.each([
  { language: 'en', rounds: 1, title: 'Round 1' },
  { language: 'pl', rounds: 1, title: 'Pierwsza seria' },
  { language: 'en', rounds: 2, title: 'Results' },
  { language: 'pl', rounds: 2, title: 'Wyniki' },
] as const)(
  'after $rounds of 2 rounds the title in $language is "$title"',
  async ({ language, rounds, title }) => {
    const html = await renderInLanguage(
      language,
      createElement(RoundResult, {
        competition: playedRounds(rounds),
        onNext: () => {},
        onMenu: () => {},
      }),
    )

    expect(html.match(/<h2[^>]*>(.*?)<\/h2>/)?.[1]).toBe(title)
  },
)
