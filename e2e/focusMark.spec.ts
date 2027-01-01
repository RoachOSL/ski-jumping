import type { Page } from '@playwright/test'
import { expect, fixEveryDraw, test } from './gameTest.ts'
import { resultOf, startCompetition } from './jumpSteps.ts'

const ONE_RIVAL_BEFORE_PLAYER = 0.625

function trainingButtonOf(page: Page) {
  return page.getByRole('button', { name: 'Training', exact: true })
}

test('a clicked button stays without the focus mark when Shift is pressed', async ({
  page,
}) => {
  await page.goto('/')
  await trainingButtonOf(page).click()

  await page.keyboard.press('Shift')

  await expect(trainingButtonOf(page)).toBeFocused()
  await expect(trainingButtonOf(page)).toHaveCSS('outline-style', 'none')
})

test('a button reached with Tab has the focus mark', async ({ page }) => {
  await page.goto('/')
  await trainingButtonOf(page).click()

  await page.keyboard.press('Shift+Tab')

  const focused = page.locator('button:focus')
  await expect(focused).toHaveText('Competition')
  await expect(focused).toHaveCSS('outline-style', 'solid')
})

test('Tab held for the table gives no focus mark to the next button', async ({
  page,
}) => {
  await fixEveryDraw(page, ONE_RIVAL_BEFORE_PLAYER)
  await startCompetition(page)
  await page.keyboard.down('Tab')
  await page.keyboard.down('Tab')

  await page
    .getByRole('button', { name: 'Skip this jump' })
    .dispatchEvent('click')
  await expect(resultOf(page)).toBeVisible()

  const next = page.getByRole('button', { name: 'Next' })
  await expect(next).toBeFocused()
  await expect(next).toHaveCSS('outline-style', 'none')
})
