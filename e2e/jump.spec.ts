import { expect, test, type Page } from '@playwright/test'

function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text())
    }
  })
  return errors
}

test('a jump ends with a result and the next one starts at once', async ({
  page,
}) => {
  const errors = collectErrors(page)
  await page.goto('/')
  await page.getByText('Click to leave the bar').waitFor()

  await page.locator('canvas').click()
  await expect(page.getByText('click on the red line')).toBeVisible()

  const result = page.getByRole('region', { name: 'Result' })
  await expect(result).toBeVisible({ timeout: 60_000 })
  await expect(result.getByText('no click at the edge')).toBeVisible()
  await expect(
    result.getByText('You did not click before the ground'),
  ).toBeVisible()

  await result.getByRole('button', { name: 'Jump again' }).click()
  await expect(result).toBeHidden()
  await expect(page.getByText('click on the red line')).toBeVisible()
  expect(errors).toEqual([])
})

test('the jump waits after the mouse is released with Escape', async ({
  page,
}) => {
  const speed = page.getByRole('definition').first()
  await page.goto('/')
  await page.locator('canvas').click()
  await expect(page.getByText('click on the red line')).toBeVisible()
  await page.waitForFunction(() => document.pointerLockElement !== null)
  await expect(speed).not.toHaveText('0 km/h')

  await page.evaluate(() => document.exitPointerLock())
  await expect(page.getByRole('button', { name: 'Paused' })).toBeVisible()
  const speedWhenPaused = await speed.innerText()
  await page.waitForTimeout(500)
  await expect(speed).toHaveText(speedWhenPaused)

  await page.getByRole('button', { name: 'Paused' }).click()
  await expect(speed).not.toHaveText(speedWhenPaused)
})

test('lost graphics show a message with a way out', async ({ page }) => {
  await page.goto('/')
  await page.getByText('Click to leave the bar').waitFor()

  await page.evaluate(() =>
    document
      .querySelector('canvas')
      ?.getContext('webgl2')
      ?.getExtension('WEBGL_lose_context')
      ?.loseContext(),
  )

  await expect(page.getByText('The graphics stopped working')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Reload the page' }),
  ).toBeVisible()
})

test('the texts change to Polish', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'przełącz na polski' }).click()

  await expect(page.getByText('Kliknij, aby ruszyć z belki')).toBeVisible()
  await expect(page).toHaveTitle('Skoki narciarskie')
})

test('a small window shows a message instead of the game', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  await expect(page.getByText('The game needs a larger window')).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
})
