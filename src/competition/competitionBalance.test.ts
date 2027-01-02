import { beforeAll, expect, test } from 'vitest'
import { PLAYER } from '../content/competition.ts'
import { RIVALS } from '../content/rivals.ts'
import { WIND_DAYS } from '../content/wind.ts'
import { TEST_PLAYERS } from '../simulation/jump/testPlayers.ts'
import { playSeason, SEASON_TIMEOUT } from '../test/utils/playSeason.ts'
import { playCompetitionOnDay } from './competitionBalance.ts'

const FAVOURITE = 'Jonas Falkner'

let placesOf: ReturnType<typeof playSeason>

beforeAll(() => {
  placesOf = playSeason(TEST_PLAYERS.average)
}, SEASON_TIMEOUT)

test('the favourite wins often but not always', () => {
  const { winShare, podiumShare } = placesOf(FAVOURITE)

  expect(winShare).toBeGreaterThan(0.18)
  expect(winShare).toBeLessThan(0.5)
  expect(podiumShare).toBeGreaterThan(0.45)
})

test('an average player is not always the last one', () => {
  expect(placesOf(PLAYER.name).averagePlace).toBeLessThan(RIVALS.length)
})

test.each(WIND_DAYS)('a competition on the day "$id" has its wind', (day) => {
  const { wind } = playCompetitionOnDay(day, 1, TEST_PLAYERS.average)

  expect(wind.id).toBe(day.id)
})
