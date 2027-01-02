import {
  playCompetition,
  summarizePlaces,
} from '../../competition/competitionBalance.ts'
import type { PlayerSkill } from '../../simulation/jump/computerPlayer.ts'

const COMPETITIONS = 80

export const SEASON_TIMEOUT = 120_000

export function playSeason(playerSkill: PlayerSkill) {
  const places = summarizePlaces(
    Array.from({ length: COMPETITIONS }, (_, index) =>
      playCompetition(index + 1, playerSkill),
    ),
  )
  return (name: string) => {
    const own = places.find((row) => row.name === name)
    if (!own) {
      throw new Error(`${name} did not take part`)
    }
    return own
  }
}
