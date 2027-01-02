import { expect, test } from 'vitest'
import { athletesOf } from '@/content/competition.ts'
import { aNumberedJumper } from '@/test/mothers/jumperMother.ts'
import { splitNamesakeNumber } from './splitNamesakeNumber.ts'

test('the number that the game gives to a namesake is separated', () => {
  const jumper = aNumberedJumper({ firstName: 'Kamil', lastName: 'Wierch' })
  const [, namesake] = athletesOf([jumper, jumper])

  expect(splitNamesakeNumber(namesake?.name ?? '')).toEqual({
    ownName: 'Kamil Wierch',
    namesakeNumber: ' (2)',
  })
})

test('a name without a number stays whole', () => {
  expect(splitNamesakeNumber('Kamil Wierch')).toEqual({
    ownName: 'Kamil Wierch',
    namesakeNumber: '',
  })
})
