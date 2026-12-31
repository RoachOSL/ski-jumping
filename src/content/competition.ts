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

export type Athlete = { name: string; country: CountryCode }

export type Rival = Athlete & { level: number }

export const PLAYER: Athlete = { name: 'Kamil Wierch', country: 'POL' }

export const JUDGE_COUNT = 5

export const ROUND_COUNT = 2

export const WEAKEST_RIVAL_SKILL = {
  reactionDelay: 0.25,
  takeOffSpread: 0.095,
  landingLead: 0.6,
  landingSpread: 0.15,
  aimSpread: 1.1,
  balanceChangeWhileLanding: 0.12,
}

export const STRONGEST_RIVAL_SKILL = {
  reactionDelay: 0.18,
  takeOffSpread: 0.022,
  landingLead: 0.48,
  landingSpread: 0.05,
  aimSpread: 0.21,
  balanceChangeWhileLanding: 0.12,
}

export const RIVALS: Rival[] = [
  { name: 'Jonas Falkner', country: 'AUT', level: 0.95 },
  { name: 'Eirik Solheim', country: 'NOR', level: 0.9 },
  { name: 'Rok Zupančar', country: 'SLO', level: 0.88 },
  { name: 'Lukas Brandner', country: 'GER', level: 0.82 },
  { name: 'Matti Koskela', country: 'FIN', level: 0.76 },
  { name: 'Paweł Groń', country: 'POL', level: 0.65 },
  { name: 'Haruto Minase', country: 'JPN', level: 0.5 },
  { name: 'Reto Amsler', country: 'SUI', level: 0.35 },
  { name: 'Vojtěch Skálar', country: 'CZE', level: 0.15 },
  { name: 'Davide Morandel', country: 'ITA', level: 0 },
]
