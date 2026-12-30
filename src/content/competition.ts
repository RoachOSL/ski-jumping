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

export type Competitor = {
  name: string
  country: CountryCode
  distance: number
  judgesPoints: number
}

export const PLAYER: Pick<Competitor, 'name' | 'country'> = {
  name: 'Kamil Wierch',
  country: 'POL',
}

export const JUDGE_COUNT = 5

export const LEADERS: Competitor[] = [
  { name: 'Jonas Falkner', country: 'AUT', distance: 128, judgesPoints: 55 },
  {
    name: 'Eirik Solheim',
    country: 'NOR',
    distance: 127.5,
    judgesPoints: 54.5,
  },
  { name: 'Rok Zupančar', country: 'SLO', distance: 126, judgesPoints: 55 },
  { name: 'Matti Koskela', country: 'FIN', distance: 124.5, judgesPoints: 54 },
  { name: 'Paweł Groń', country: 'POL', distance: 123, judgesPoints: 54.5 },
]
