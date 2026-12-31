import { createElement } from 'react'
import { expect, test } from 'vitest'
import {
  createCompetition,
  isRival,
  type Competition,
} from '@/competition/competition.ts'
import { COMPETITION_SETUP } from '@/content/competition.ts'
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

test.each([
  {
    language: 'en',
    place: 'Now in place 2',
    toLead: 'To lead: about 118.0 m',
  },
  {
    language: 'pl',
    place: 'Teraz 2. miejsce',
    toLead: 'Do prowadzenia około 118,0 m',
  },
] as const)(
  'the panel in $language shows the place and the length to lead',
  async ({ language, place, toLead }) => {
    const competition = secondInLastRound()
    const html = await renderInLanguage(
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

    expect(html).toContain(place)
    expect(html).toContain(toLead)
  },
)
