import type { Page } from '@playwright/test'
import { expect } from './gameTest.ts'

export const START_HINT = 'Click to leave the bar'

export async function chooseMode(
  page: Page,
  name: 'Free jump' | 'Competition' | 'Training',
) {
  await page.getByRole('button', { name, exact: true }).click()
}

export function startWindowOf(page: Page) {
  return page.getByRole('dialog', { name: 'New competition' })
}

export async function openCompetition(page: Page) {
  await chooseMode(page, 'Competition')
  await startWindowOf(page).getByRole('button', { name: 'Start' }).click()
}

export async function openTraining(page: Page) {
  await page.goto('/')
  await chooseMode(page, 'Training')
}

export function startHintOf(page: Page) {
  return page.getByText(START_HINT)
}

export function takeOffHintOf(page: Page) {
  return page.getByText('Click on the red line')
}

export async function skipToOwnJump(page: Page) {
  const skip = page.getByRole('button', { name: 'Skip to my jump' })
  const hint = startHintOf(page)
  await expect(skip.or(hint)).toBeVisible()
  if (await skip.isVisible()) {
    await skip.click()
  }
  await expect(hint).toBeVisible()
}

export async function skipToRoundResults(page: Page) {
  const skip = page.getByRole('button', { name: 'Skip to the results' })
  const results = page.getByRole('region', {
    name: /^(Results after round 1|Final results)$/,
  })
  await page.keyboard.press('Enter')
  await expect(skip.or(results)).toBeVisible()
  if (await skip.isVisible()) {
    await skip.click()
  }
  await expect(results).toBeVisible()
}

export async function leaveTheBar(page: Page) {
  await page.locator('canvas').click()
  await expect(page.getByRole('img', { name: 'Balance' })).toBeVisible({
    timeout: 30_000,
  })
}

export function resultOf(page: Page) {
  return page.getByRole('region', { name: 'Result' })
}

export async function jumpAndReadJudges(page: Page) {
  const flags = resultOf(page)
    .getByRole('list', { name: 'Judges’ marks' })
    .getByRole('img')
  await leaveTheBar(page)
  await expect(flags).toHaveCount(5, { timeout: 60_000 })
  return flags.evaluateAll((images) =>
    images.map((image) => image.getAttribute('aria-label')),
  )
}
