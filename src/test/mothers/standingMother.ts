import type { Standing } from '../../competition/competition.ts'
import { PLAYER } from '../../content/competition.ts'

export function aStanding(changes: Partial<Standing> = {}): Standing {
  return {
    athlete: PLAYER,
    place: 1,
    distances: [120],
    points: 100,
    ...changes,
  }
}
