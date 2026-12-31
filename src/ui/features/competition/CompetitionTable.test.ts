import { createElement } from 'react'
import { expect, test } from 'vitest'
import { PLAYER, type Rival } from '@/content/competition.ts'
import type { Standing } from '@/competition/competition.ts'
import { CompetitionTable } from './CompetitionTable.tsx'
import { renderInLanguage } from '@/test/renderInLanguage.ts'

const RIVAL: Rival = {
  id: 'rival-falkner',
  name: 'Jonas Falkner',
  country: 'AUT',
  level: 0.5,
}

const PLAYER_STANDING: Standing = {
  athlete: PLAYER,
  place: 1,
  distances: [128.5, 131],
  points: 270.4,
}

function competitionTable(
  standings: Standing[],
  roundCount = 2,
  highlightedId = PLAYER.id,
) {
  return createElement(CompetitionTable, {
    standings,
    roundCount,
    highlightedId,
    title: 'Standings',
    nextLabel: 'Next',
    onNext: () => {},
    onMenu: null,
  })
}

function bodyRows(html: string): string[] {
  const body = html.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? ''
  return body.match(/<tr[\s\S]*?<\/tr>/g) ?? []
}

function headerColumnCount(html: string): number {
  const header = html.match(/<thead>([\s\S]*?)<\/thead>/)?.[1] ?? ''
  return (header.match(/<th\b/g) ?? []).length
}

function cellsOf(row: string): string[] {
  return Array.from(
    row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g),
    (match) => match[1] ?? '',
  )
}

test.each([
  { language: 'en', texts: ['128.5 m', '131.0 m', '270.4'] },
  { language: 'pl', texts: ['128,5 m', '131,0 m', '270,4'] },
] as const)(
  'shows the lengths and the points in $language',
  async ({ language, texts }) => {
    const html = await renderInLanguage(
      language,
      competitionTable([PLAYER_STANDING]),
    )

    const visibleText = html.replace(/<[^>]+>/g, '')
    texts.forEach((text) => expect(visibleText).toContain(text))
  },
)

test.each([1, 2, 4])('has a column for each of %i rounds', async (rounds) => {
  const html = await renderInLanguage(
    'en',
    competitionTable([PLAYER_STANDING], rounds),
  )

  expect(html.match(/Jump \d/g)).toHaveLength(rounds)
})

test('leaves a round without a jump empty', async () => {
  const standing: Standing = {
    athlete: PLAYER,
    place: 1,
    distances: [128.5],
    points: 135.2,
  }

  const html = await renderInLanguage('en', competitionTable([standing]))
  const [row] = bodyRows(html)
  const cells = cellsOf(row ?? '')
  const lengthCells = cells.filter((cell) =>
    cell.replace(/<[^>]+>/g, '').includes(' m'),
  )

  expect(lengthCells).toHaveLength(1)
  expect(cells).toHaveLength(headerColumnCount(html))
})

test.each([RIVAL, PLAYER])(
  'marks only the row of $name',
  async ({ id, name }) => {
    const rival: Standing = {
      athlete: RIVAL,
      place: 1,
      distances: [131, 129.5],
      points: 275.1,
    }
    const player: Standing = {
      athlete: PLAYER,
      place: 2,
      distances: [128.5, 131],
      points: 270.4,
    }

    const html = await renderInLanguage(
      'en',
      competitionTable([rival, player], 2, id),
    )
    const rows = bodyRows(html)
    const marked = rows.filter((row) => row.includes('aria-current="true"'))
    const highlighted = rows.filter((row) => row.includes('bg-highlight'))

    expect(marked).toHaveLength(1)
    expect(marked[0]).toContain(name)
    expect(html.split('aria-current="true"')).toHaveLength(2)
    expect(highlighted).toEqual(marked)
  },
)

test('shows a shared place on both rows', async () => {
  const first: Standing = {
    athlete: RIVAL,
    place: 2,
    distances: [128.5, 130],
    points: 265,
  }
  const second: Standing = {
    athlete: PLAYER,
    place: 2,
    distances: [129, 129],
    points: 265,
  }

  const html = await renderInLanguage('en', competitionTable([first, second]))
  const places = bodyRows(html).map((row) =>
    cellsOf(row)[0]?.replace(/<[^>]+>/g, ''),
  )

  expect(places).toEqual(['2', '2'])
})
