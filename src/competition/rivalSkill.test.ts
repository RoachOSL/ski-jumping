import { expect, test } from 'vitest'
import { RIVALS } from '../content/competition.ts'
import { LARGE_HILL } from '../content/hill.ts'
import { TUNING } from '../content/tuning.ts'
import { DEGREE, mix } from '../simulation/exactMath.ts'
import { playJump } from '../simulation/jump/computerPlayer.ts'
import { createHill } from '../simulation/jump/hill.ts'
import { createJump } from '../simulation/jump/jump.ts'
import { createRandom } from '../simulation/random.ts'
import { drawCompetitionWind } from './competitionWind.ts'
import { skillOfLevel } from './rivalSkill.ts'

const JUMPS = 40
const OPENING_TIME = 0.9
const HALF_OPEN_SKIS_LEAN =
  mix(TUNING.uprightBestLeanDegrees, TUNING.uprightLeanDegrees, 0.5) * DEGREE

const hill = createHill(LARGE_HILL)

function mostUprightLean(level: number, seed: number): number {
  const wind = drawCompetitionWind(createRandom(seed))
  const setup = { hill, tuning: TUNING, wind, seed }
  const { commands } = playJump(setup, skillOfLevel(level))
  const jump = createJump(setup)
  let mostUpright = 0
  for (const command of commands) {
    jump.advance(command)
    const { phase, time, edgeTime, landingPressTime, lean } = jump.state
    const isSettled = time - edgeTime > OPENING_TIME
    if (phase === 'flight' && isSettled && landingPressTime === null) {
      mostUpright = Math.max(mostUpright, lean)
    }
  }
  return mostUpright
}

test.each(RIVALS)(
  '$name never closes the skis from the take-off to the landing',
  ({ level }) => {
    const leans = Array.from({ length: JUMPS }, (_, index) =>
      mostUprightLean(level, index + 1),
    )

    expect(Math.max(...leans)).toBeLessThan(HALF_OPEN_SKIS_LEAN)
  },
)
