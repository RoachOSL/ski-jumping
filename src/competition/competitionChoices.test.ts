import { describe, expect, test } from 'vitest'
import {
  athleteOf,
  athletesOf,
  DEFAULT_JUMPER,
} from '../content/competition.ts'
import { RIVALS } from '../content/rivals.ts'
import {
  aNumberedJumper,
  anotherJumper,
  someChoices,
} from '../test/mothers/jumperMother.ts'
import {
  choicesSchemaFor,
  competitionChoicesSchema,
  DEFAULT_CHOICES,
  NUMBER_TAKEN,
  readChoices,
  rivalCountsFor,
} from './competitionChoices.ts'

const JUMPER = aNumberedJumper()
const OTHER_JUMPER = aNumberedJumper({ ...anotherJumper(), number: 2 })
const CHOICES = someChoices()

const FIELDS = {
  guests: [],
  rivalCount: 1,
  roundCount: 3,
}

function fourGuests() {
  return Array.from({ length: 4 }, (_, index) =>
    aNumberedJumper({ number: index + 2 }),
  )
}

describe('reading the choices', () => {
  test('takes the allowed values', () => {
    expect(readChoices(FIELDS)).toEqual(CHOICES)
  })

  test('removes the spaces around a name', () => {
    const { guests } = readChoices({
      ...FIELDS,
      guests: [{ ...JUMPER, firstName: '  Anna ' }],
    })

    expect(guests[0]?.firstName).toBe('Anna')
  })

  test('shortens a name that is too long for the screen', () => {
    const { guests } = readChoices({
      ...FIELDS,
      guests: [{ ...JUMPER, lastName: 'x'.repeat(100) }],
    })

    expect(guests[0]?.lastName).toHaveLength(16)
  })

  test('keeps two correct guests', () => {
    const guests = [JUMPER, OTHER_JUMPER]

    expect(readChoices({ ...FIELDS, guests }).guests).toEqual(guests)
  })

  test('cuts four guests to the first three', () => {
    const guests = fourGuests()

    expect(readChoices({ ...FIELDS, guests }).guests).toEqual(
      guests.slice(0, 3),
    )
  })

  test('a wrong country of the second guest leaves the first unchanged', () => {
    const { guests } = readChoices({
      ...FIELDS,
      guests: [JUMPER, { ...OTHER_JUMPER, country: 'XYZ' }],
    })

    expect(guests).toEqual([
      JUMPER,
      { ...OTHER_JUMPER, country: DEFAULT_JUMPER.country },
    ])
  })

  test.each([
    {
      what: 'a blank first name',
      field: 'firstName',
      saved: '  ',
      expected: DEFAULT_JUMPER.firstName,
    },
    {
      what: 'a last name that is no text',
      field: 'lastName',
      saved: 7,
      expected: DEFAULT_JUMPER.lastName,
    },
    {
      what: 'an unknown country',
      field: 'country',
      saved: 'XYZ',
      expected: DEFAULT_JUMPER.country,
    },
  ] as const)(
    'replaces $what of a guest with the default',
    ({ field, saved, expected }) => {
      const { guests } = readChoices({
        ...FIELDS,
        guests: [{ ...JUMPER, [field]: saved }],
      })

      expect(guests).toEqual([{ ...JUMPER, [field]: expected }])
    },
  )

  test.each([
    { what: 'a list that is no list', fields: { guests: 7 } },
    { what: 'no rivals', fields: { rivalCount: 0 } },
    { what: 'too many rivals', fields: { rivalCount: RIVALS.length + 1 } },
    { what: 'a count written as a text', fields: { rivalCount: '1' } },
    { what: 'a count that is a list', fields: { roundCount: [3] } },
    { what: 'half a round', fields: { roundCount: 1.5 } },
    { what: 'too many rounds', fields: { roundCount: 99 } },
  ])('replaces $what with the default', ({ fields }) => {
    expect(readChoices(fields)).toEqual(DEFAULT_CHOICES)
  })
})

describe('the number of rivals', () => {
  test.each([
    { people: 1, mostRivals: 49 },
    { people: 2, mostRivals: 48 },
    { people: 4, mostRivals: 46 },
  ])(
    '$people in front of the computer can have 1 to $mostRivals rivals',
    ({ people, mostRivals }) => {
      const counts = rivalCountsFor(people)

      expect([counts[0], counts.at(-1)]).toEqual([1, mostRivals])
    },
  )

  test('a saved competition that is too large loses rivals, not people', () => {
    const guests = fourGuests().slice(0, 3)

    const choices = readChoices({ ...FIELDS, guests, rivalCount: 49 })

    expect(choices.guests).toHaveLength(3)
    expect(choices.rivalCount).toBe(46)
  })
})

describe('checking the choices', () => {
  test.each([
    {
      what: 'a blank first name',
      choices: { ...CHOICES, guests: [{ ...JUMPER, firstName: '   ' }] },
    },
    {
      what: 'a last name of 17 characters',
      choices: {
        ...CHOICES,
        guests: [{ ...JUMPER, lastName: 'x'.repeat(17) }],
      },
    },
    { what: 'four guests', choices: { ...CHOICES, guests: fourGuests() } },
    {
      what: 'the country XYZ',
      choices: { ...CHOICES, guests: [{ ...JUMPER, country: 'XYZ' }] },
    },
    { what: 'no rivals', choices: { ...CHOICES, rivalCount: 0 } },
    {
      what: '51 ski jumpers',
      choices: {
        guests: [OTHER_JUMPER],
        rivalCount: 49,
        roundCount: 2,
      },
    },
    { what: '5 rounds', choices: { ...CHOICES, roundCount: 5 } },
  ])('refuses $what', ({ choices }) => {
    expect(competitionChoicesSchema.safeParse(choices).success).toBe(false)
  })

  test('accepts correct choices without the spaces around the first name', () => {
    const result = competitionChoicesSchema.safeParse({
      ...CHOICES,
      guests: [{ ...JUMPER, firstName: '  Anna ' }],
    })

    expect(result.success && result.data.guests).toEqual([JUMPER])
  })
})

describe('the numbers of the people', () => {
  function checkNumbers(ownNumber: number, guestNumbers: number[]) {
    const guests = guestNumbers.map((number) => aNumberedJumper({ number }))
    return choicesSchemaFor(ownNumber).safeParse({ ...CHOICES, guests })
  }

  test.each([
    { ownNumber: 7, guestNumbers: [7], refused: 0 },
    { ownNumber: 1, guestNumbers: [7, 7], refused: 1 },
  ])(
    'own $ownNumber with guests $guestNumbers refuses only guest $refused',
    ({ ownNumber, guestNumbers, refused }) => {
      const result = checkNumbers(ownNumber, guestNumbers)

      expect(
        result.error?.issues.map(({ path, message }) => ({ path, message })),
      ).toEqual([
        { path: ['guests', refused, 'number'], message: NUMBER_TAKEN },
      ])
    },
  )

  test('accepts numbers that nobody else has', () => {
    expect(checkNumbers(1, [2, 3]).success).toBe(true)
  })
})

test('the name in the results is the first name and the last name', () => {
  expect(athleteOf(JUMPER, 0)).toEqual({
    id: 'player-1',
    name: 'Anna Nowak',
    firstName: 'Anna',
    lastName: 'Nowak',
    country: 'NOR',
    number: 7,
  })
})

test('people with the same name and country get a number', () => {
  const people = athletesOf([JUMPER, JUMPER, JUMPER])
  const { name } = athleteOf(JUMPER, 0)

  expect(people.map((person) => person.name)).toEqual([
    name,
    `${name} (2)`,
    `${name} (3)`,
  ])
})

test('people with the same name from two countries get no number', () => {
  const people = athletesOf([
    { ...JUMPER, country: 'POL' },
    { ...JUMPER, country: 'NOR' },
  ])

  expect(new Set(people.map(({ name }) => name)).size).toBe(1)
})
