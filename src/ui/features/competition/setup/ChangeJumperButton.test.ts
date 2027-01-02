import { createElement } from 'react'
import { expect, test } from 'vitest'
import { athleteOf } from '@/content/competition.ts'
import { aNumberedJumper } from '@/test/mothers/jumperMother.ts'
import { renderInLanguage } from '@/test/utils/renderInLanguage.ts'
import { ChangeJumperButton } from './ChangeJumperButton.tsx'

const ATHLETE = athleteOf(aNumberedJumper(), 0)

test.each([
  { language: 'en', name: 'Change ski jumper: Anna Nowak' },
  { language: 'pl', name: 'Zmień skoczka: Anna Nowak' },
] as const)('names the button in $language', async ({ language, name }) => {
  const markup = await renderInLanguage(
    language,
    createElement(ChangeJumperButton, {
      athlete: ATHLETE,
      onClick: () => {},
    }),
  )

  expect(markup).toContain(`aria-label="${name}"`)
})
