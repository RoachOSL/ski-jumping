import { expect, test } from 'vitest'
import { addJump, type Competition } from '@/competition/competition.ts'
import { aCompetition } from '@/test/mothers/competitionMother.ts'
import { aPlayedJump } from '@/test/mothers/jumpMother.ts'
import { findLengthToLead } from '@/ui/features/competition/leaders/leaders.ts'
import type { BestJumps } from '@/ui/shared/utils/bestJumps.ts'
import type { SlopeLines } from '@/render/slopeLines.ts'
import type { JumpMode } from '../modes/jumpMode.ts'
import { chooseSlopeLines } from './useSlopeLines.ts'

type Case = {
  name: string
  mode: JumpMode
  jumps: Pick<BestJumps, 'longest' | 'last'>
  competition: Competition | null
  expected: SlopeLines
}

const CASES: Case[] = [
  {
    name: 'training shows the longest jump and the last jump to beat',
    mode: 'training',
    jumps: { longest: 120, last: 110 },
    competition: null,
    expected: { longest: 120, toBeat: 110 },
  },
  {
    name: 'one line is enough when the last jump is the longest',
    mode: 'free-jump',
    jumps: { longest: 120, last: 120 },
    competition: null,
    expected: { longest: 120, toBeat: null },
  },
  {
    name: 'a free jump has no lines before the first jump',
    mode: 'free-jump',
    jumps: { longest: null, last: null },
    competition: null,
    expected: { longest: null, toBeat: null },
  },
  {
    name: 'a fall is the jump to beat',
    mode: 'free-jump',
    jumps: { longest: null, last: 90 },
    competition: null,
    expected: { longest: null, toBeat: 90 },
  },
  {
    name: 'without a competition there is no line',
    mode: 'competition',
    jumps: { longest: null, last: null },
    competition: null,
    expected: { longest: null, toBeat: null },
  },
]

test.each(CASES)('$name', ({ mode, jumps, competition, expected }) => {
  expect(chooseSlopeLines(mode, jumps, competition)).toEqual(expected)
})

test('a competition shows only the length to lead', () => {
  const competition = addJump(aCompetition(), aPlayedJump(120))
  const lines = chooseSlopeLines(
    'competition',
    { longest: 130, last: 125 },
    competition,
  )

  expect(lines).toEqual({
    longest: null,
    toBeat: findLengthToLead(competition),
  })
  expect(lines.toBeat).toBeGreaterThan(0)
})
