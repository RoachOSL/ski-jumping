export const COUNTRIES = [
  'AUT',
  'CZE',
  'FIN',
  'GER',
  'ITA',
  'JPN',
  'NOR',
  'POL',
  'SLO',
  'SUI',
] as const

export type CountryCode = (typeof COUNTRIES)[number]

export type Jumper = {
  firstName: string
  lastName: string
  country: CountryCode
}

export type NumberedJumper = Jumper & { number: number }

export type Athlete = Jumper & { id: string; name: string }

export type Player = Athlete & { number: number }

export const DEFAULT_JUMPER: Jumper = {
  firstName: 'Kamil',
  lastName: 'Wierch',
  country: 'POL',
}

export const DEFAULT_JUMPER_NUMBER = 1

export const DEFAULT_NUMBERED_JUMPER: NumberedJumper = {
  ...DEFAULT_JUMPER,
  number: DEFAULT_JUMPER_NUMBER,
}

const FIRST_PLAYER_NUMBER = 1

export const PLAYER = athleteOf(DEFAULT_NUMBERED_JUMPER, 0)

export function athleteOf(jumper: NumberedJumper, index: number): Player {
  return {
    id: `player-${index + FIRST_PLAYER_NUMBER}`,
    name: fullNameOf(jumper),
    firstName: jumper.firstName,
    lastName: jumper.lastName,
    country: jumper.country,
    number: jumper.number,
  }
}

export function fullNameOf({
  firstName,
  lastName,
}: Pick<Jumper, 'firstName' | 'lastName'>): string {
  return `${firstName} ${lastName}`
}

export function athletesOf(jumpers: readonly NumberedJumper[]): Player[] {
  const athletes = jumpers.map(athleteOf)
  return athletes.map((athlete, index) => {
    const namesakesBefore = athletes
      .slice(0, index)
      .filter((other) => hasSameNameAndCountry(athlete, other)).length
    return namesakesBefore === 0
      ? athlete
      : { ...athlete, name: `${athlete.name} (${namesakesBefore + 1})` }
  })
}

function hasSameNameAndCountry(athlete: Athlete, other: Athlete): boolean {
  return athlete.name === other.name && athlete.country === other.country
}

export const JUDGE_COUNT = 5

export const LARGEST_COMPETITION = 50

export const COMPETITION_SETUP = {
  players: [PLAYER],
  rivalCount: LARGEST_COMPETITION - 1,
  roundCount: 2,
}
