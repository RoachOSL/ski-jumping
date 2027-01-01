import { expect, test } from 'vitest'
import { PLAYER } from '../content/competition.ts'
import { TEST_PLAYERS } from '../simulation/jump/testPlayers.ts'
import {
  LONG_SEASON_COMPETITIONS,
  playSeason,
  SEASON_TIMEOUT,
} from '../test/utils/playSeason.ts'

test(
  'a very good player can win but does not always win',
  () => {
    const { winShare } = playSeason(
      TEST_PLAYERS['very-good'],
      LONG_SEASON_COMPETITIONS,
    )(PLAYER.name)

    expect(winShare).toBeGreaterThan(0.2)
    expect(winShare).toBeLessThan(0.6)
  },
  SEASON_TIMEOUT,
)
