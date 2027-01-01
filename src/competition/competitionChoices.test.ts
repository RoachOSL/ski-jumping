import { describe, expect, test } from 'vitest'
import {
  athleteOf,
  athletesOf,
  DEFAULT_JUMPER,
  RIVALS,
} from '../content/competition.ts'
import {
  aJumper,
  anotherJumper,
  someChoices,
} from '../test/mothers/jumperMother.ts'
import {
  competitionChoicesSchema,
  DEFAULT_CHOICES,
  readChoices,
  rivalCountsFor,
} from './competitionChoices.ts'

const JUMPER = aJumper()
const OTHER_JUMPER = anotherJumper()
const CHOICES = someChoices()

const FIELDS = {
  jumpers: [JUMPER],
  rivalCount: 1,
  roundCount: 3,
}

describe('reading the choices', () => {
  test('takes the allowed values', () => {
    expect(readChoices(FIELDS)).toEqual(CHOICES)
  })

  test('removes the spaces around a name', () => {
    const { jumpers } = readChoices({
      ...FIELDS,
      jumpers: [{ ...JUMPER, firstName: '  Anna ' }],
    })

    expect(jumpers[0]?.firstName).toBe('Anna')
  })

  test('shortens a name that is too long for the screen', () => {
    const { jumpers } = readChoices({
      ...FIELDS,
      jumpers: [{ ...JUMPER, lastName: 'x'.repeat(100) }],
    })

    expect(jumpers[0]?.lastName).toHaveLength(16)
  })

  test('keeps two correct jumpers', () => {
    const jumpers = [JUMPER, OTHER_JUMPER]

    expect(readChoices({ ...FIELDS, jumpers }).jumpers).toEqual(jumpers)
  })

  test('cuts five jumpers to the first four', () => {
    const jumpers = Array.from({ length: 5 }, (_, index) => ({
      ...JUMPER,
      firstName: `Anna${index}`,
    }))

    expect(readChoices({ ...FIELDS, jumpers }).jumpers).toEqual(
      jumpers.slice(0, 4),
    )
  })

  test('a wrong country of the second jumper leaves the first unchanged', () => {
    const { jumpers } = readChoices({
      ...FIELDS,
      jumpers: [JUMPER, { ...OTHER_JUMPER, country: 'XYZ' }],
    })

    expect(jumpers).toEqual([
      JUMPER,
      { ...OTHER_JUMPER, country: DEFAULT_JUMPER.country },
    ])
  })

  test.each([
    {
      what: 'a blank first name',
      fields: { jumpers: [{ ...DEFAULT_JUMPER, firstName: '  ' }] },
    },
    {
      what: 'a last name that is no text',
      fields: { jumpers: [{ ...DEFAULT_JUMPER, lastName: 7 }] },
    },
    {
      what: 'an unknown country',
      fields: { jumpers: [{ ...DEFAULT_JUMPER, country: 'XYZ' }] },
    },
    { what: 'an empty list of jumpers', fields: { jumpers: [] } },
    { what: 'a list that is no list', fields: { jumpers: 7 } },
    { what: 'a rival count below zero', fields: { rivalCount: -1 } },
    { what: 'too many rivals', fields: { rivalCount: RIVALS.length + 1 } },
    { what: 'a count written as a text', fields: { rivalCount: '1' } },
    { what: 'a count that is a list', fields: { roundCount: [3] } },
    { what: 'half a round', fields: { roundCount: 1.5 } },
    { what: 'too many rounds', fields: { roundCount: 99 } },
  ])('replaces $what with the default', ({ fields }) => {
    expect(readChoices(fields)).toEqual(DEFAULT_CHOICES)
  })

  test('no rivals is allowed', () => {
    expect(readChoices({ rivalCount: 0 }).rivalCount).toBe(0)
  })
})

describe('the number of rivals', () => {
  test.each([
    { people: 1, mostRivals: 19 },
    { people: 2, mostRivals: 18 },
    { people: 4, mostRivals: 16 },
  ])(
    '$people in front of the computer can have up to $mostRivals rivals',
    ({ people, mostRivals }) => {
      const counts = rivalCountsFor(people)

      expect([counts[0], counts.at(-1)]).toEqual([0, mostRivals])
    },
  )

  test('a saved competition that is too large loses rivals, not people', () => {
    const jumpers = Array.from({ length: 4 }, () => JUMPER)

    const choices = readChoices({ ...FIELDS, jumpers, rivalCount: 19 })

    expect(choices.jumpers).toHaveLength(4)
    expect(choices.rivalCount).toBe(16)
  })
})

describe('checking the choices', () => {
  test.each([
    {
      what: 'a blank first name',
      choices: { ...CHOICES, jumpers: [{ ...JUMPER, firstName: '   ' }] },
    },
    {
      what: 'a last name of 17 characters',
      choices: {
        ...CHOICES,
        jumpers: [{ ...JUMPER, lastName: 'x'.repeat(17) }],
      },
    },
    { what: 'no jumpers', choices: { ...CHOICES, jumpers: [] } },
    {
      what: 'five jumpers',
      choices: {
        ...CHOICES,
        jumpers: Array.from({ length: 5 }, () => JUMPER),
      },
    },
    {
      what: 'the country XYZ',
      choices: { ...CHOICES, jumpers: [{ ...JUMPER, country: 'XYZ' }] },
    },
    { what: '-1 rivals', choices: { ...CHOICES, rivalCount: -1 } },
    {
      what: '21 ski jumpers',
      choices: {
        jumpers: [JUMPER, OTHER_JUMPER],
        rivalCount: 19,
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
      jumpers: [{ ...JUMPER, firstName: '  Anna ' }],
    })

    expect(result.success && result.data).toEqual(CHOICES)
  })
})

test('the name in the results is the first name and the last name', () => {
  expect(athleteOf(JUMPER, 0)).toEqual({
    id: 'player-1',
    name: 'Anna Nowak',
    country: 'NOR',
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
