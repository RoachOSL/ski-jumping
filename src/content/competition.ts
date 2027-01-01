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

export type Rival = Athlete & { level: number }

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

export const WEAKEST_RIVAL_SKILL = {
  reactionDelay: 0.25,
  takeOffSpread: 0.095,
  landingLead: 0.6,
  landingSpread: 0.15,
  aimSpread: 0.15,
  overleanSpread: 1.3,
  balanceChangeWhileLanding: 0.12,
}

export const STRONGEST_RIVAL_SKILL = {
  reactionDelay: 0.18,
  takeOffSpread: 0.022,
  landingLead: 0.48,
  landingSpread: 0.05,
  aimSpread: 0.08,
  overleanSpread: 0.1,
  balanceChangeWhileLanding: 0.12,
}

export const RIVALS: Rival[] = [
  { id: 'rival-falkner', name: 'Jonas Falkner', country: 'AUT', level: 0.9 },
  { id: 'rival-solheim', name: 'Eirik Solheim', country: 'NOR', level: 0.82 },
  { id: 'rival-zupancar', name: 'Rok Zupančar', country: 'SLO', level: 0.8 },
  { id: 'rival-brandner', name: 'Lukas Brandner', country: 'GER', level: 0.74 },
  { id: 'rival-koskela', name: 'Matti Koskela', country: 'FIN', level: 0.68 },
  { id: 'rival-gron', name: 'Paweł Groń', country: 'POL', level: 0.6 },
  { id: 'rival-minase', name: 'Haruto Minase', country: 'JPN', level: 0.5 },
  { id: 'rival-amsler', name: 'Reto Amsler', country: 'SUI', level: 0.35 },
  { id: 'rival-skalar', name: 'Vojtěch Skálar', country: 'CZE', level: 0.15 },
  { id: 'rival-morandel', name: 'Davide Morandel', country: 'ITA', level: 0 },
]

export const COMPETITION_SETUP = {
  players: [PLAYER],
  rivalCount: RIVALS.length,
  roundCount: 2,
}
