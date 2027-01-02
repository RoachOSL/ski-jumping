import { createElement } from 'react'
import { expect, test } from 'vitest'
import { PLAYER } from '@/content/competition.ts'
import { RIVALS } from '@/content/rivals.ts'
import type { Standing } from '@/competition/competition.ts'
import { aRival } from '@/test/mothers/jumperMother.ts'
import { aStanding } from '@/test/mothers/standingMother.ts'
import { CompetitionTable } from './CompetitionTable.tsx'
import { bodyRows } from '@/test/utils/bodyRows.ts'
import { renderInLanguage } from '@/test/utils/renderInLanguage.ts'

const RIVAL = aRival({ name: 'Jonas Falkner' })

const PLAYER_STANDING = aStanding({
  place: 1,
  distances: [128.5, 131],
  points: 270.4,
})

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

test('a round without a jump has a dash', async () => {
  const standing = aStanding({
    place: 1,
    distances: [128.5],
    points: 135.2,
  })

  const html = await renderInLanguage('en', competitionTable([standing]))
  const [row] = bodyRows(html)
  const cells = cellsOf(row ?? '')
  const texts = cells.map((cell) => cell.replace(/<[^>]+>/g, ''))

  expect(texts.filter((text) => text.includes(' m'))).toHaveLength(1)
  expect(texts.filter((text) => text === '–')).toHaveLength(1)
  expect(cells).toHaveLength(headerColumnCount(html))
})

test('shows a medal only for the first three places', async () => {
  const standings = [0, 1, 2, 3].map((index) =>
    aStanding({
      athlete: RIVALS[index] ?? PLAYER,
      place: index + 1,
      distances: [120],
      points: 100,
    }),
  )

  const html = await renderInLanguage('en', competitionTable(standings))
  const rows = bodyRows(html)
  const medalRows = rows.map((row) => row.includes('<svg viewBox="0 0 32 38"'))
  const places = rows.map((row) => cellsOf(row)[0]?.replace(/<[^>]+>/g, ''))

  expect(medalRows).toEqual([true, true, true, false])
  expect(places).toEqual(['1', '2', '3', '4'])
})

test.each([RIVAL, PLAYER])(
  'marks only the row of $name',
  async ({ id, name }) => {
    const rival = aStanding({
      athlete: RIVAL,
      place: 1,
      distances: [131, 129.5],
      points: 275.1,
    })
    const player = aStanding({
      place: 2,
      distances: [128.5, 131],
      points: 270.4,
    })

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

test('only the first row below place 30 starts with the line of the cut', async () => {
  const standings = [30, 31, 32].map((place) =>
    aStanding({ athlete: aRival({ id: `rival-${place}` }), place }),
  )

  const html = await renderInLanguage('en', competitionTable(standings))
  const isBelowLine = bodyRows(html).map((row) =>
    row.includes('data-below-cut="true"'),
  )

  expect(isBelowLine).toEqual([false, true, false])
})

test('shows a shared place on both rows', async () => {
  const first = aStanding({
    athlete: RIVAL,
    place: 2,
    distances: [128.5, 130],
    points: 265,
  })
  const second = aStanding({
    place: 2,
    distances: [129, 129],
    points: 265,
  })

  const html = await renderInLanguage('en', competitionTable([first, second]))
  const places = bodyRows(html).map((row) =>
    cellsOf(row)[0]?.replace(/<[^>]+>/g, ''),
  )

  expect(places).toEqual(['2', '2'])
})
