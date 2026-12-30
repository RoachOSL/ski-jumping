import { createElement } from 'react'
import { expect, test } from 'vitest'
import { renderInLanguage } from '@/test/renderInLanguage.ts'
import styles from '@/ui/styles.css?raw'
import { balanceAngle, FREE_BALANCE_SHARE } from './balanceGauge.ts'
import { BalanceGauge } from './BalanceGauge.tsx'
import { PositionGauge } from './PositionGauge.tsx'

const SMALLEST_READABLE_CONTRAST = 3

function colorOf(name: string): string {
  const value = new RegExp(`--color-${name}: ([^;]+);`).exec(styles)?.[1]
  if (!value) {
    throw new Error(`No color ${name}`)
  }
  const reference = /^var\(--color-(.+)\)$/.exec(value)?.[1]
  return reference ? colorOf(reference) : value
}

function brightnessOf(name: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const part = parseInt(colorOf(name).slice(start, start + 2), 16) / 255
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

test.each(['gauge-track', 'gauge-target', 'gauge-target-active'])(
  'the lines of the field stand out from %s without colour',
  (surface) => {
    const contrast =
      (brightnessOf(surface) + 0.05) / (brightnessOf('gauge-mark') + 0.05)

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
