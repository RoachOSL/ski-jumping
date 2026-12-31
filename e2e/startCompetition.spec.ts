import type { Page } from '@playwright/test'
import { expect, test } from './gameTest.ts'
import {
  chooseMode,
  leaveTheBar,
  resultOf,
  skipToOwnJump,
  skipToRoundResults,
  startWindowOf,
} from './jumpSteps.ts'

const BESIDE_THE_BUTTON = { x: 400, y: 200 }

async function openStartWindow(page: Page) {
  await page.goto('/')
  await chooseMode(page, 'Competition')
}

async function startDuel(page: Page) {
  const window = startWindowOf(page)
  await openStartWindow(page)
  await window.getByLabel('First name').fill('Anna')
  await window.getByLabel('Last name').fill('Nowak')
  await window.getByLabel('Country').selectOption('Norway')
  await window.getByLabel('Number of rivals').selectOption('1')
  await window.getByLabel('Number of rounds').selectOption('1')
  await window.getByLabel('Last name').press('Enter')
}

async function finishDuel(page: Page) {
  await startDuel(page)
  await skipToOwnJump(page)
  await leaveTheBar(page)
  await expect(resultOf(page)).toBeVisible({ timeout: 60_000 })
  await skipToRoundResults(page)
}

test('a competition of one round against one rival has the chosen jumper', async ({
  page,
}) => {
  await finishDuel(page)

  const rows = page
    .getByRole('region', { name: 'Final results' })
    .locator('tbody')
    .getByRole('row')
  await expect(rows).toHaveCount(2)
  await expect(rows.filter({ hasText: 'Anna Nowak' })).toContainText('NOR')
})

test('Enter on the final results opens the window without starting', async ({
  page,
}) => {
  await finishDuel(page)
  await page.mouse.click(BESIDE_THE_BUTTON.x, BESIDE_THE_BUTTON.y)

  await page.keyboard.down('Enter')
  await page.keyboard.down('Enter')

  await expect(startWindowOf(page)).toBeVisible()
  await expect(startWindowOf(page).getByLabel('First name')).toHaveValue('Anna')
})

test('a small window hides the start window and keeps what was typed', async ({
  page,
}) => {
  const window = startWindowOf(page)
  await openStartWindow(page)
  await window.getByLabel('First name').fill('Anna')

  await page.setViewportSize({ width: 1000, height: 700 })
  await expect(window).toBeHidden()
  await page.setViewportSize({ width: 1280, height: 720 })

  await expect(window.getByLabel('First name')).toHaveValue('Anna')
})

test('the final results lead back to the menu', async ({ page }) => {
  await finishDuel(page)

  await page.getByRole('button', { name: 'Back to the menu' }).click()

  await expect(
    page.getByRole('region', { name: 'Your best free jumps' }),
  ).toBeVisible()
})

test('the choices are remembered after a reload', async ({ page }) => {
  await startDuel(page)
  await expect(startWindowOf(page)).toBeHidden()

  await openStartWindow(page)

  const window = startWindowOf(page)
  await expect(window.getByLabel('Last name')).toHaveValue('Nowak')
  await expect(window.getByLabel('Country')).toHaveValue('NOR')
  await expect(window.getByLabel('Number of rivals')).toHaveValue('1')
})

test('closing the window stays in the free jump', async ({ page }) => {
  await openStartWindow(page)

  await page.keyboard.press('Escape')

  await expect(startWindowOf(page)).toBeHidden()
  await expect(
    page.getByRole('region', { name: 'Your best free jumps' }),
  ).toBeVisible()
})

test('a blank name does not start the competition', async ({ page }) => {
  await openStartWindow(page)
  await startWindowOf(page).getByLabel('First name').fill('   ')

  await startWindowOf(page).getByRole('button', { name: 'Start' }).click()

  await expect(startWindowOf(page)).toBeVisible()
})
