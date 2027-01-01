import type { Page } from '@playwright/test'
import { expect, test } from './gameTest.ts'
import {
  chooseMode,
  leaveTheBar,
  openTraining,
  pauseOf,
  skipToOwnJump,
  startCompetition,
  startHintOf,
} from './jumpSteps.ts'

async function pauseTheJump(page: Page) {
  await leaveTheBar(page)
  await page.waitForFunction(() => document.pointerLockElement !== null)
  await page.evaluate(() => document.exitPointerLock())
  await expect(pauseOf(page)).toBeVisible()
}

async function waitForNextFrame(page: Page) {
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      }),
  )
}

function isMouseCaptured(page: Page) {
  return page.evaluate(() => document.pointerLockElement !== null)
}

function modeButton(page: Page, name: 'Free jump' | 'Training') {
  return page.getByRole('button', { name, exact: true })
}

for (const mode of ['Free jump', 'Training'] as const) {
  test(`a paused jump can be started again: ${mode}`, async ({ page }) => {
    await page.goto('/')
    await chooseMode(page, mode)
    await pauseTheJump(page)

    await page.getByRole('button', { name: 'Start again' }).click()

    await expect(startHintOf(page)).toBeVisible()
    await expect(modeButton(page, mode)).toHaveAttribute('aria-pressed', 'true')
    await expect(pauseOf(page)).toBeHidden()
  })
}

test('the pause leads from training back to the menu', async ({ page }) => {
  await openTraining(page)
  await pauseTheJump(page)

  await page.getByRole('button', { name: 'Back to the menu' }).click()

  await expect(startHintOf(page)).toBeVisible()
  await expect(modeButton(page, 'Free jump')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('Escape keeps a paused jump paused', async ({ page }) => {
  await page.goto('/')
  await pauseTheJump(page)

  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await waitForNextFrame(page)

  await expect(pauseOf(page)).toBeVisible()
  expect(await isMouseCaptured(page)).toBe(false)
})

test('Escape in the question about the end leads back to the pause', async ({
  page,
}) => {
  await startCompetition(page)
  await skipToOwnJump(page)
  await pauseTheJump(page)
  const question = page.getByRole('dialog', { name: 'End competition?' })
  await page.getByRole('button', { name: 'End competition' }).click()
  await expect(
    question.getByRole('button', { name: 'Keep jumping' }),
  ).toBeFocused()

  await page.keyboard.press('Escape')

  await expect(question).toBeHidden()
  await expect(pauseOf(page)).toBeVisible()
})

test('a paused jump of a competition cannot be started again', async ({
  page,
}) => {
  await startCompetition(page)
  await skipToOwnJump(page)

  await pauseTheJump(page)

  await expect(page.getByRole('button', { name: 'Start again' })).toBeHidden()
})

test('a competition can be left from the pause after a question', async ({
  page,
}) => {
  await startCompetition(page)
  await skipToOwnJump(page)
  await pauseTheJump(page)

  await page.getByRole('button', { name: 'End competition' }).click()
  await page.getByRole('button', { name: 'End it' }).click()

  await expect(startHintOf(page)).toBeVisible()
  await expect(modeButton(page, 'Free jump')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
