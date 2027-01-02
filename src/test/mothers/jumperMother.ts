import type { CompetitionChoices } from '../../competition/competitionChoices.ts'
import type { OwnJumper } from '../../competition/ownJumper.ts'
import { PLAYER, type Jumper } from '../../content/competition.ts'
import { type Rival } from '../../content/rivals.ts'
import type { GradeChances, RivalChances } from '../../content/rivalMistakes.ts'

const ALWAYS_PERFECT: GradeChances = [100, 0, 0, 0]

export function aJumper(changes: Partial<Jumper> = {}): Jumper {
  return { firstName: 'Anna', lastName: 'Nowak', country: 'NOR', ...changes }
}

export function anOwnJumper(changes: Partial<OwnJumper> = {}): OwnJumper {
  return { ...aJumper(), number: 7, ...changes }
}

export function anotherJumper(): Jumper {
  return aJumper({ firstName: 'Jan', lastName: 'Kowalski', country: 'POL' })
}

export function someRivalChances(
  changes: Partial<RivalChances> = {},
): RivalChances {
  return {
    takeOff: ALWAYS_PERFECT,
    flight: ALWAYS_PERFECT,
    balance: ALWAYS_PERFECT,
    landing: ALWAYS_PERFECT,
    ...changes,
  }
}

export function aRival(changes: Partial<Rival> = {}): Rival {
  return {
    id: 'rival-test',
    name: 'Test Rival',
    firstName: 'Test',
    lastName: 'Rival',
    country: PLAYER.country,
    chances: someRivalChances(),
    ...changes,
  }
}

export function someChoices(
  changes: Partial<CompetitionChoices> = {},
): CompetitionChoices {
  return { jumpers: [aJumper()], rivalCount: 1, roundCount: 3, ...changes }
}
