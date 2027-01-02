import {
  createCompetition,
  type Competition,
  type CompetitionJump,
  type CompetitionSetup,
} from '../../competition/competition.ts'
import { COMPETITION_SETUP, PLAYER } from '../../content/competition.ts'

export const SMALL_COMPETITION_RIVALS = 19

type CompetitionChanges = Partial<CompetitionSetup & Competition> & {
  seed?: number
}

export function aCompetition({
  seed = 1,
  players = COMPETITION_SETUP.players,
  rivalCount = SMALL_COMPETITION_RIVALS,
  roundCount = COMPETITION_SETUP.roundCount,
  ...changes
}: CompetitionChanges = {}): Competition {
  const setup = { players, rivalCount, roundCount }
  return { ...createCompetition(seed, setup), ...changes }
}

export function aCompetitionJump(
  changes: Partial<CompetitionJump> = {},
): CompetitionJump {
  return {
    athlete: PLAYER,
    round: 1,
    distance: 120,
    points: 100,
    windStart: 0,
    ...changes,
  }
}
