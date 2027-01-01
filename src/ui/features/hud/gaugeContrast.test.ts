import { createElement } from 'react'
import { expect, test } from 'vitest'
import {
  contrastBetween,
  SMALLEST_READABLE_CONTRAST,
} from '@/test/utils/contrast.ts'
import { renderInLanguage } from '@/test/utils/renderInLanguage.ts'
import styles from '@/ui/styles.css?raw'
import { balanceAngle, FREE_BALANCE_SHARE } from './balanceGauge.ts'
import { BalanceGauge } from './BalanceGauge.tsx'
import { PositionGauge } from './PositionGauge.tsx'
import { SpeedRing } from './SpeedRing.tsx'
import { TARGET_END_PATHS } from './speedRing.ts'

function colorOf(name: string): number {
  const value = new RegExp(`--color-${name}: ([^;]+);`).exec(styles)?.[1]
  if (!value) {
    throw new Error(`No color ${name}`)
  }
  const reference = /^var\(--color-(.+)\)$/.exec(value)?.[1]
  return reference ? colorOf(reference) : parseInt(value.replace('#', ''), 16)
}

test.each(['gauge-track', 'gauge-target', 'gauge-target-active'])(
  'the lines of the field stand out from %s without colour',
  (surface) => {
    const contrast = contrastBetween(colorOf(surface), colorOf('gauge-mark'))

    expect(contrast).toBeGreaterThanOrEqual(SMALLEST_READABLE_CONTRAST)
  },
)

test('the balance gauge has a line at both ends of the field', async () => {
  const gauge = createElement(BalanceGauge, { ref: null })
  const html = await renderInLanguage('en', gauge)
  const angles = [...html.matchAll(/rotate\((\S+) /g)].map((match) =>
    Number(match[1]),
  )

  expect(angles).toEqual([
    balanceAngle(-FREE_BALANCE_SHARE),
    balanceAngle(FREE_BALANCE_SHARE),
  ])
})

test('the position gauge has a line at both ends of the field', async () => {
  const gauge = createElement(PositionGauge, { ref: null })
  const html = await renderInLanguage('en', gauge)

  expect(html).toMatch(/class="[^"]*border-y-2 border-gauge-mark[^"]*"/)
})

test('the speed ring has a line at both ends of the best speed', async () => {
  const ring = createElement(SpeedRing, { ref: null })
  const html = await renderInLanguage('en', ring)
  const lines = [...html.matchAll(/stroke-gauge-mark"[^>]* d="([^"]+)"/g)]

  expect(lines.map((line) => line[1])).toEqual(TARGET_END_PATHS)
})
