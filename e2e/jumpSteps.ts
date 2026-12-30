import type { Page } from '@playwright/test'
import { expect } from './gameTest.ts'

export async function chooseMode(
  page: Page,
  name: 'Free jump' | 'Competition' | 'Training',
) {
  await page.getByRole('button', { name, exact: true }).click()
}

export async function openTraining(page: Page) {
  await page.goto('/')
  await chooseMode(page, 'Training')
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
