import { createElement } from 'react'
import { expect, test } from 'vitest'
import { PLAYER } from '@/content/competition.ts'
import { aRival } from '@/test/mothers/jumperMother.ts'
import { bodyRows } from '@/test/utils/bodyRows.ts'
import { renderInLanguage } from '@/test/utils/renderInLanguage.ts'
import { Leaderboard, type LeaderboardRow } from './Leaderboard.tsx'

const RIVAL = aRival({ name: 'Jonas Falkner' })

function leaderboard(rows: LeaderboardRow[]) {
  return createElement(Leaderboard, { title: 'Best jumps', rows })
}

function visibleText(html: string): string {
  return html.replace(/<[^>]+>/g, '')
}

function headTexts(html: string): string[] {
  return Array.from(html.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g), (match) =>
    visibleText(match[1] ?? '').trim(),
  )
}

function firstRow(attributes: Partial<LeaderboardRow> = {}): LeaderboardRow {
  return {
    id: PLAYER.id,
    place: 1,
    athlete: PLAYER,
    distance: 128.5,
    points: 129.4,
    isHighlighted: false,
    ...attributes,
  }
}

test('before any jump all five places are empty and have no medal', async () => {
  const html = await renderInLanguage('en', leaderboard([]))
  const rows = bodyRows(html)

  expect(rows).toHaveLength(5)
  expect(
    rows.filter((row) => row.startsWith('<tr aria-hidden="true"')),
  ).toHaveLength(5)
  expect(html).not.toContain('<svg')
})

test('after two jumps three of the five places are empty', async () => {
  const html = await renderInLanguage(
    'en',
    leaderboard([
      firstRow(),
      firstRow({
        id: RIVAL.id,
        place: 2,
        athlete: RIVAL,
        distance: 130,
        points: 131.2,
      }),
    ]),
  )
  const rows = bodyRows(html)

  expect(rows).toHaveLength(5)
  expect(
    rows.filter((row) => row.startsWith('<tr aria-hidden="true"')),
  ).toHaveLength(3)
})

test('shows a shared first place with a gold medal on both rows', async () => {
  const html = await renderInLanguage(
    'en',
    leaderboard([
      firstRow(),
      firstRow({ id: RIVAL.id, place: 1, athlete: RIVAL }),
    ]),
  )
  const goldRows = bodyRows(html).filter((row) =>
    row.includes('fill-medal-gold'),
  )

  expect(goldRows).toHaveLength(2)
})

test('marks only the highlighted second row', async () => {
  const html = await renderInLanguage(
    'en',
    leaderboard([
      firstRow(),
      firstRow({
        id: RIVAL.id,
        place: 2,
        athlete: RIVAL,
        isHighlighted: true,
      }),
    ]),
  )
  const markedRows = bodyRows(html).filter((row) =>
    row.includes('aria-current="true"'),
  )

  expect(markedRows).toHaveLength(1)
  expect(markedRows[0]).toContain(RIVAL.name)
  expect(html.split('aria-current="true"')).toHaveLength(2)
})

test.each([
  { language: 'en', texts: ['128.5 m', '129.4'] },
  { language: 'pl', texts: ['128,5 m', '129,4'] },
] as const)(
  'shows the length and the points in $language',
  async ({ language, texts }) => {
    const html = await renderInLanguage(
      language,
      leaderboard([firstRow({ distance: 128.5, points: 129.4 })]),
    )
    const visible = visibleText(html)

    texts.forEach((text) => expect(visible).toContain(text))
  },
)

test('shows the five column headings in English', async () => {
  const html = await renderInLanguage('en', leaderboard([]))

  expect(headTexts(html)).toEqual([
    'Place',
    'Name',
    'Country',
    'Length',
    'Points',
  ])
})
