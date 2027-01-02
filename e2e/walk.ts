import type { Page } from '@playwright/test'
import { expect } from './gameTest.ts'
import { findCutTexts, readButtons } from './screenChecks.ts'

const TO_POLISH = 'PL – przełącz na polski'
const TO_ENGLISH = 'EN – switch to English'
const PRESS_TIMEOUT = 10_000

export type Walk = ReturnType<typeof startWalk>

export function startWalk(page: Page) {
  const errors: string[] = []
  const seen = new Set<string>()
  const pressed = new Set<string>()
  page.on('pageerror', ({ message }) => errors.push(message))
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text())
    }
  })

  async function expectSoundScreen() {
    await page.evaluate(() => document.fonts.ready)
    let buttons = await page.evaluate(readButtons)
    await expect
      .poll(async () => {
        buttons = await page.evaluate(readButtons)
        return buttons.filter(({ problem }) => problem !== null)
      })
      .toEqual([])
    expect(
      await page.evaluate(findCutTexts, 'section *, dialog *'),
      'cut texts',
    ).toEqual([])
    expect(errors, 'errors of the page').toEqual([])
    expect(buttons, 'a way on').not.toEqual([])
    return buttons
  }

  async function checkScreen() {
    const buttons = await expectSoundScreen()
    buttons.forEach(({ name }) => seen.add(name))
  }

  async function press(name: string) {
    await page
      .getByRole('button', { name, exact: true })
      .or(page.getByRole('switch', { name, exact: true }))
      .last()
      .click({ timeout: PRESS_TIMEOUT })
    pressed.add(name)
  }

  async function checkScreenInBothLanguages() {
    await checkScreen()
    await press(TO_POLISH)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pl')
    await expectSoundScreen()
    await press(TO_ENGLISH)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  }

  function expectEveryButtonPressed(pressedInOtherWalks: string[] = []) {
    const known = [TO_POLISH, ...pressed, ...pressedInOtherWalks]
    expect([...seen].filter((name) => !known.includes(name))).toEqual([])
  }

  return {
    checkScreen,
    checkScreenInBothLanguages,
    press,
    expectEveryButtonPressed,
  }
}
