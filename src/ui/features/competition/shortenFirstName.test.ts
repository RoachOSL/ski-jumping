import { expect, test } from 'vitest'
import { shortenFirstName } from './shortenFirstName.ts'

test.each([
  {
    name: 'one first name',
    firstName: 'Kamil',
    lastName: 'Wierch',
    result: 'K. Wierch',
  },
  {
    name: 'two first names',
    firstName: 'Tormod Olav',
    lastName: 'Vinterstad',
    result: 'T. Vinterstad',
  },
  {
    name: 'a last name of two words',
    firstName: 'Halvard',
    lastName: 'Nord Fjellheim',
    result: 'H. Nord Fjellheim',
  },
  {
    name: 'a last name with a hyphen',
    firstName: 'Anna',
    lastName: 'Kowalska-Nowak',
    result: 'A. Kowalska-Nowak',
  },
  {
    name: 'a Polish letter',
    firstName: 'Łukasz',
    lastName: 'Żyła',
    result: 'Ł. Żyła',
  },
])('shortens $name', ({ firstName, lastName, result }) => {
  expect(shortenFirstName({ firstName, lastName })).toBe(result)
})
