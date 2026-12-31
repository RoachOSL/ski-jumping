import type { Page } from '@playwright/test'
import { expect, test } from './gameTest.ts'
import {
  chooseMode,
  leaveTheBar,
  openCompetition,
  openTraining,
  skipToOwnJump,
} from './jumpSteps.ts'

async function pauseTheJump(page: Page) {
  await leaveTheBar(page)
  await page.waitForFunction(() => document.pointerLockElement !== null)
  await page.evaluate(() => document.exitPointerLock())
  await expect(page.getByRole('button', { name: 'Paused' })).toBeVisible()
}

function modeButton(page: Page, name: 'Free jump' | 'Training') {
  return page.getByRole('button', { name, exact: true })
}

for (const mode of ['Free jump', 'Training'] as const) {
  test(`a paused jump can be started again: ${mode}`, async ({ page }) => {
    await page.goto('/')
    await chooseMode(page, mode)
    await pauseTheJump(page)

    await page.getByRole('button', { name: 'Restart the jump' }).click()

    await expect(page.getByText('Click to leave the bar')).toBeVisible()
    await expect(modeButton(page, mode)).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: 'Paused' })).toBeHidden()
  })
}

test('the pause leads from training back to the menu', async ({ page }) => {
  await openTraining(page)
  await pauseTheJump(page)

  await page.getByRole('button', { name: 'Back to the menu' }).click()

  await expect(page.getByText('Click to leave the bar')).toBeVisible()
  await expect(modeButton(page, 'Free jump')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('a paused jump of a competition cannot be started again', async ({
  page,
}) => {
  await page.goto('/')
  await openCompetition(page)
  await skipToOwnJump(page)

  await pauseTheJump(page)

  await expect(
    page.getByRole('button', { name: 'Restart the jump' }),
  ).toBeHidden()
})

test('a competition can be left from the pause after a question', async ({
  page,
}) => {
  await page.goto('/')
  await openCompetition(page)
  await skipToOwnJump(page)
  await pauseTheJump(page)

  await page.getByRole('button', { name: 'End competition' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'End it' }).click()

  await expect(page.getByText('Click to leave the bar')).toBeVisible()
  await expect(modeButton(page, 'Free jump')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
