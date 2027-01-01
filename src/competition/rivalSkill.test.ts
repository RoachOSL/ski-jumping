import { expect, test } from 'vitest'
import { RIVALS } from '../content/competition.ts'
import { TUNING } from '../content/tuning.ts'
import { DEGREE, mix } from '../shared/exactMath.ts'
import { aJumpSetup } from '../test/mothers/jumpMother.ts'
import { leansInFlight } from '../test/utils/leansInFlight.ts'
import { createRandom } from '../shared/random.ts'
import { drawCompetitionWind } from './competitionWind.ts'
import { skillOfLevel } from './rivalSkill.ts'

const JUMPS = 40
const HALF_OPEN_SKIS_LEAN =
  mix(TUNING.uprightBestLeanDegrees, TUNING.uprightLeanDegrees, 0.5) * DEGREE

function mostUprightLean(level: number, seed: number): number {
  const wind = drawCompetitionWind(createRandom(seed))
  const setup = aJumpSetup({ wind, seed })
  return Math.max(...leansInFlight(setup, skillOfLevel(level)))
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
