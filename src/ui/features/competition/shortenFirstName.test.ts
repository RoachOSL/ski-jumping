import { expect, test } from 'vitest'
import { shortenFirstName } from './shortenFirstName.ts'

test.each([
  { name: 'two words', input: 'Kamil Wierch', result: 'K. Wierch' },
  { name: 'three words', input: 'Jan Maria Nowak', result: 'J. Maria Nowak' },
  { name: 'one word', input: 'Kamil', result: 'Kamil' },
  {
    name: 'a surname with a hyphen',
    input: 'Anna Kowalska-Nowak',
    result: 'A. Kowalska-Nowak',
  },
  { name: 'a Polish letter', input: 'Łukasz Żyła', result: 'Ł. Żyła' },
  { name: 'spaces around', input: '  Kamil Wierch ', result: 'K. Wierch' },
  { name: 'an empty name', input: '', result: '' },
])('shortens the first name of $name', ({ input, result }) => {
  expect(shortenFirstName(input)).toBe(result)
})
