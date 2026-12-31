import { createElement } from 'react'
import { expect, test } from 'vitest'
import {
  createCompetition,
  isRival,
  type Competition,
} from '@/competition/competition.ts'
import {
  athleteOf,
  COMPETITION_SETUP,
  DEFAULT_JUMPER,
  PLAYER,
} from '@/content/competition.ts'
import { CALM } from '@/content/wind.ts'
import { renderInLanguage } from '@/test/renderInLanguage.ts'
import { WatchControls } from './WatchControls.tsx'

const FIRST_ROUND_POINTS = [120, 110, 100]

function secondInLastRound(): Competition {
  const competition = createCompetition(1, {
    ...COMPETITION_SETUP,
    rivalCount: 2,
  })
  const firstRound = competition.firstRoundOrder.map((athlete, index) => ({
    athlete,
    round: 1,
    distance: 120,
    points: FIRST_ROUND_POINTS[index] ?? 0,
    windStart: 0,
  }))
  const lastRound = firstRound
    .slice(-1)
    .map((jump) => ({ ...jump, round: 2, points: 120 }))
  return {
    ...competition,
    wind: { ...CALM, headwind: 0 },
    jumps: [...firstRound, ...lastRound],
  }
}

function renderPanel(language: 'en' | 'pl', competition: Competition) {
  return renderInLanguage(
    language,
    createElement(WatchControls, {
      watching: {
        watchSpeed: 1,
        setWatchSpeed: () => {},
        skipWatchedJump: () => {},
      },
      modes: {
        competition,
        watchedRival: competition.firstRoundOrder.find(isRival) ?? null,
        isPlayerStillToJump: true,
        skipRivals: () => {},
      },
      isJumping: true,
    }),
  )
}

test.each([
  {
    language: 'en',
    place: 'Now in place 2',
    toLead: 'To lead you need about118.0 m',
  },
  {
    language: 'pl',
    place: 'Teraz 2. miejsce',
    toLead: 'Do prowadzenia około118,0 m',
  },
] as const)(
  'the panel in $language shows the place and the length to lead',
  async ({ language, place, toLead }) => {
    const html = await renderPanel(language, secondInLastRound())

    const text = html.replace(/<[^>]+>/g, '')
    expect(text).toContain(place)
    expect(text).toContain(toLead)
  },
)

test.each([
  { people: 'one person', players: [PLAYER], label: 'Skip to my jump' },
  {
    people: 'two people',
    players: [PLAYER, athleteOf(DEFAULT_JUMPER, 1)],
    label: 'Skip to a player’s jump',
  },
])('with $people the button says "$label"', async ({ players, label }) => {
  const competition = createCompetition(1, { ...COMPETITION_SETUP, players })

  expect(await renderPanel('en', competition)).toContain(label)
})
