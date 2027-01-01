import { expect, test } from 'vitest'
import { LARGE_HILL } from '@/content/hill.ts'
import {
  litSegments,
  segmentPath,
  shownSpeed,
  TARGET_END_PATHS,
} from './speedRing.ts'

const best = LARGE_HILL.bestEdgeSpeed

test.each([
  { name: 'standing', speed: 0, lit: 0 },
  { name: 'just below the first share', speed: best / 11 - 0.01, lit: 0 },
  { name: 'at the first share', speed: best / 11, lit: 1 },
  { name: 'at the last blue share', speed: (best * 10) / 11, lit: 10 },
  { name: 'good speed', speed: best * 0.97, lit: 11 },
  { name: 'best speed', speed: best, lit: 12 },
  { name: 'above the best speed', speed: best * 1.2, lit: 12 },
])('$name lights $lit segments', ({ speed, lit }) => {
  expect(litSegments(speed)).toBe(lit)
})

test.each([
  { name: 'on the inrun', speed: 20, edgeSpeed: 0, shown: 20 },
  { name: 'in flight', speed: 30, edgeSpeed: 25, shown: 25 },
])('$name shows $shown', ({ speed, edgeSpeed, shown }) => {
  expect(shownSpeed({ speed, edgeSpeed })).toBe(shown)
})

const PATH_PATTERN =
  /^M (-?\d+\.\d{2}) (-?\d+\.\d{2}) A 38 38 0 0 1 (-?\d+\.\d{2}) (-?\d+\.\d{2})$/

function pathEnds(path: string) {
  const match = PATH_PATTERN.exec(path)
  if (!match) {
    throw new Error(`Unexpected segment path: ${path}`)
  }
  return {
    startX: Number(match[1]),
    startY: Number(match[2]),
    endX: Number(match[3]),
    endY: Number(match[4]),
  }
}

test('the first segment starts left of the middle and the last ends right of it', () => {
  const first = pathEnds(segmentPath(0))
  const last = pathEnds(segmentPath(11))
  expect(first.startX).toBeLessThan(0)
  expect(last.endX).toBeGreaterThan(0)
  expect(first.startX).toBe(-last.endX)
  expect(first.startY).toBe(last.endY)
})

test('the lines of the best speed lie at the start and the end of its segments', () => {
  expect(TARGET_END_PATHS).toEqual([
    'M 33.48 -5.90 L 41.36 -7.29',
    'M 29.44 17.00 L 36.37 21.00',
  ])
})
