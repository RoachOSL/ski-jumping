import { beforeAll, expect, test } from 'vitest'
import { PLAYER } from '../content/competition.ts'
import { TEST_PLAYERS } from '../simulation/jump/testPlayers.ts'
import { playSeason, SEASON_TIMEOUT } from '../test/playSeason.ts'

const FAVOURITE = 'Jonas Falkner'

let placesOf: ReturnType<typeof playSeason>

beforeAll(() => {
  placesOf = playSeason(TEST_PLAYERS.average)
}, SEASON_TIMEOUT)

test('the favourite wins often but not always', () => {
  const { winShare, podiumShare } = placesOf(FAVOURITE)

  expect(winShare).toBeGreaterThan(0.3)
  expect(winShare).toBeLessThan(0.65)
  expect(podiumShare).toBeGreaterThan(0.7)
})

test('an average player is not always the last one', () => {
  expect(placesOf(PLAYER.name).averagePlace).toBeLessThan(10)
})
