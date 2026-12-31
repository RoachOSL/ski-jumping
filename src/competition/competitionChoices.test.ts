import { describe, expect, test } from 'vitest'
import { athleteOf, RIVALS } from '../content/competition.ts'
import {
  DEFAULT_CHOICES,
  readChoices,
  type CompetitionChoices,
} from './competitionChoices.ts'

const CHOICES: CompetitionChoices = {
  jumper: { firstName: 'Anna', lastName: 'Nowak', country: 'NOR' },
  rivalCount: 1,
  roundCount: 3,
}

const FIELDS = {
  firstName: 'Anna',
  lastName: 'Nowak',
  country: 'NOR',
  rivalCount: 1,
  roundCount: 3,
}

describe('reading the choices', () => {
  test('takes the allowed values', () => {
    expect(readChoices(FIELDS)).toEqual(CHOICES)
  })

  test('removes the spaces around a name', () => {
    const { jumper } = readChoices({ ...FIELDS, firstName: '  Anna ' })

    expect(jumper.firstName).toBe('Anna')
  })

  test('shortens a name that is too long for the screen', () => {
    const { jumper } = readChoices({ ...FIELDS, lastName: 'x'.repeat(100) })

    expect(jumper.lastName).toHaveLength(16)
  })

  test.each([
    { what: 'a blank first name', fields: { firstName: '  ' } },
    { what: 'a last name that is no text', fields: { lastName: 7 } },
    { what: 'an unknown country', fields: { country: 'XYZ' } },
    { what: 'no rivals', fields: { rivalCount: 0 } },
    { what: 'too many rivals', fields: { rivalCount: RIVALS.length + 1 } },
    { what: 'a count written as a text', fields: { rivalCount: '1' } },
    { what: 'a count that is a list', fields: { roundCount: [3] } },
    { what: 'half a round', fields: { roundCount: 1.5 } },
    { what: 'too many rounds', fields: { roundCount: 99 } },
  ])('replaces $what with the default', ({ fields }) => {
    const { jumper, ...numbers } = readChoices(fields)

    expect({ jumper, ...numbers }).toEqual(DEFAULT_CHOICES)
  })
})

test('the name in the results is the first name and the last name', () => {
  expect(athleteOf(CHOICES.jumper)).toEqual({
    name: 'Anna Nowak',
    country: 'NOR',
  })
})
