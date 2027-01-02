import type { RivalChances } from './rivalMistakes.ts'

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

export type Athlete = { id: string; name: string; country: CountryCode }

export type Rival = Athlete & { chances: RivalChances }

export type Jumper = {
  firstName: string
  lastName: string
  country: CountryCode
}

export const DEFAULT_JUMPER: Jumper = {
  firstName: 'Kamil',
  lastName: 'Wierch',
  country: 'POL',
}

const FIRST_PLAYER_NUMBER = 1

export const PLAYER = athleteOf(DEFAULT_JUMPER, 0)

export function athleteOf(
  { firstName, lastName, country }: Jumper,
  index: number,
): Athlete {
  return {
    id: `player-${index + FIRST_PLAYER_NUMBER}`,
    name: `${firstName} ${lastName}`,
    country,
  }
}

export function athletesOf(jumpers: readonly Jumper[]): Athlete[] {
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

export const LARGEST_COMPETITION = 20

export const RIVALS: Rival[] = [
  {
    id: 'rival-falkner',
    name: 'Jonas Falkner',
    country: 'AUT',
    chances: {
      takeOff: [38, 42, 16, 4],
      flight: [38, 43, 15, 4],
      balance: [36, 44, 16, 4],
      landing: [36, 44, 15, 5],
    },
  },
  {
    id: 'rival-solheim',
    name: 'Eirik Solheim',
    country: 'NOR',
    chances: {
      takeOff: [36, 42, 17, 5],
      flight: [25, 39, 25, 11],
      balance: [29, 41, 22, 8],
      landing: [26, 41, 24, 9],
    },
  },
  {
    id: 'rival-zupancar',
    name: 'Rok Zupančar',
    country: 'SLO',
    chances: {
      takeOff: [27, 41, 23, 9],
      flight: [32, 40, 20, 8],
      balance: [27, 40, 24, 9],
      landing: [28, 41, 23, 8],
    },
  },
  {
    id: 'rival-aurach',
    name: 'Clemens Aurach',
    country: 'AUT',
    chances: {
      takeOff: [31, 41, 21, 7],
      flight: [18, 36, 31, 15],
      balance: [30, 42, 21, 7],
      landing: [31, 42, 20, 7],
    },
  },
  {
    id: 'rival-brandner',
    name: 'Lukas Brandner',
    country: 'GER',
    chances: {
      takeOff: [34, 41, 19, 6],
      flight: [16, 36, 32, 16],
      balance: [24, 40, 26, 10],
      landing: [26, 40, 25, 9],
    },
  },
  {
    id: 'rival-haukdal',
    name: 'Sindre Haukdal',
    country: 'NOR',
    chances: {
      takeOff: [29, 40, 23, 8],
      flight: [19, 37, 30, 14],
      balance: [17, 35, 32, 16],
      landing: [32, 41, 20, 7],
    },
  },
  {
    id: 'rival-koskela',
    name: 'Matti Koskela',
    country: 'FIN',
    chances: {
      takeOff: [23, 38, 27, 12],
      flight: [18, 36, 31, 15],
      balance: [30, 40, 22, 8],
      landing: [27, 40, 24, 9],
    },
  },
  {
    id: 'rival-takamori',
    name: 'Ren Takamori',
    country: 'JPN',
    chances: {
      takeOff: [19, 35, 30, 16],
      flight: [27, 37, 25, 11],
      balance: [20, 38, 29, 13],
      landing: [25, 40, 25, 10],
    },
  },
  {
    id: 'rival-gron',
    name: 'Paweł Groń',
    country: 'POL',
    chances: {
      takeOff: [33, 41, 20, 6],
      flight: [10, 28, 36, 26],
      balance: [19, 37, 30, 14],
      landing: [21, 38, 29, 12],
    },
  },
  {
    id: 'rival-podlogar',
    name: 'Anže Podlogar',
    country: 'SLO',
    chances: {
      takeOff: [23, 39, 26, 12],
      flight: [19, 36, 30, 15],
      balance: [12, 29, 35, 24],
      landing: [19, 36, 31, 14],
    },
  },
  {
    id: 'rival-minase',
    name: 'Haruto Minase',
    country: 'JPN',
    chances: {
      takeOff: [17, 33, 32, 18],
      flight: [11, 29, 36, 24],
      balance: [18, 37, 31, 14],
      landing: [24, 40, 26, 10],
    },
  },
  {
    id: 'rival-ahrendt',
    name: 'Felix Ahrendt',
    country: 'GER',
    chances: {
      takeOff: [23, 39, 26, 12],
      flight: [10, 27, 36, 27],
      balance: [14, 30, 34, 22],
      landing: [11, 25, 38, 26],
    },
  },
  {
    id: 'rival-zawrat',
    name: 'Szymon Zawrat',
    country: 'POL',
    chances: {
      takeOff: [26, 40, 24, 10],
      flight: [9, 26, 36, 29],
      balance: [7, 20, 39, 34],
      landing: [15, 31, 34, 20],
    },
  },
  {
    id: 'rival-amsler',
    name: 'Reto Amsler',
    country: 'SUI',
    chances: {
      takeOff: [16, 32, 33, 19],
      flight: [8, 23, 36, 33],
      balance: [17, 35, 32, 16],
      landing: [9, 24, 39, 28],
    },
  },
  {
    id: 'rival-rautavirta',
    name: 'Joonas Rautavirta',
    country: 'FIN',
    chances: {
      takeOff: [8, 25, 40, 27],
      flight: [10, 28, 36, 26],
      balance: [10, 24, 37, 29],
      landing: [11, 27, 37, 25],
    },
  },
  {
    id: 'rival-havelin',
    name: 'Ondřej Havelín',
    country: 'CZE',
    chances: {
      takeOff: [16, 32, 33, 19],
      flight: [6, 18, 37, 39],
      balance: [5, 18, 40, 37],
      landing: [9, 24, 39, 28],
    },
  },
  {
    id: 'rival-skalar',
    name: 'Vojtěch Skálar',
    country: 'CZE',
    chances: {
      takeOff: [10, 26, 39, 25],
      flight: [5, 16, 37, 42],
      balance: [10, 24, 37, 29],
      landing: [13, 28, 36, 23],
    },
  },
  {
    id: 'rival-oberwaldner',
    name: 'Nils Oberwaldner',
    country: 'SUI',
    chances: {
      takeOff: [7, 24, 41, 28],
      flight: [6, 17, 37, 40],
      balance: [5, 16, 41, 38],
      landing: [6, 20, 41, 33],
    },
  },
  {
    id: 'rival-morandel',
    name: 'Davide Morandel',
    country: 'ITA',
    chances: {
      takeOff: [5, 22, 43, 30],
      flight: [2, 10, 38, 50],
      balance: [3, 14, 42, 41],
      landing: [4, 17, 43, 36],
    },
  },
]

export const COMPETITION_SETUP = {
  players: [PLAYER],
  rivalCount: RIVALS.length,
  roundCount: 2,
}
