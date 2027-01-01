import type { CompetitionChoices } from '../../competition/competitionChoices.ts'
import type { OwnJumper } from '../../competition/ownJumper.ts'
import { PLAYER, type Jumper, type Rival } from '../../content/competition.ts'

export function aJumper(changes: Partial<Jumper> = {}): Jumper {
  return { firstName: 'Anna', lastName: 'Nowak', country: 'NOR', ...changes }
}

export function anOwnJumper(changes: Partial<OwnJumper> = {}): OwnJumper {
  return { ...aJumper(), number: 7, ...changes }
}

export function anotherJumper(): Jumper {
  return aJumper({ firstName: 'Jan', lastName: 'Kowalski', country: 'POL' })
}

export function aRival(changes: Partial<Rival> = {}): Rival {
  return {
    id: 'rival-test',
    name: 'Rival',
    country: PLAYER.country,
    level: 0.5,
    ...changes,
  }
}

export function someChoices(
  changes: Partial<CompetitionChoices> = {},
): CompetitionChoices {
  return { jumpers: [aJumper()], rivalCount: 1, roundCount: 3, ...changes }
}
