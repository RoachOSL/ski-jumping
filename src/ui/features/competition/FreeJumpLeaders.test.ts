import { createElement } from 'react'
import { expect, test } from 'vitest'
import { renderInLanguage } from '@/test/renderInLanguage.ts'
import { FreeJumpLeaders } from './FreeJumpLeaders.tsx'

test.each([
  { name: 'no wind', averageHeadwind: 0, length: '129.0 m' },
  { name: 'a headwind', averageHeadwind: 1, length: '133.0 m' },
  { name: 'a tailwind', averageHeadwind: -2, length: '120.0 m' },
])(
  'the lead needs about $length in $name',
  async ({ averageHeadwind, length }) => {
    const panel = await renderInLanguage(
      'en',
      createElement(FreeJumpLeaders, { averageHeadwind }),
    )

    expect(panel).toContain(`>${length}</strong>`)
  },
)
