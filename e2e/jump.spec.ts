import type { Page } from '@playwright/test'
import { drawTheSameWindEveryTime, expect, test } from './gameTest.ts'
import {
  chooseMode,
  openTraining,
  startHintOf,
  takeOffHintOf,
} from './jumpSteps.ts'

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

async function refuseNextPointerLock(page: Page) {
  await page.evaluate(() => {
    const allowLock = Element.prototype.requestPointerLock
    Element.prototype.requestPointerLock = function () {
      Element.prototype.requestPointerLock = allowLock
      return Promise.reject(new DOMException('Too soon', 'SecurityError'))
    }
    document.exitPointerLock()
  })
}

async function blockStorage(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new DOMException('Blocked', 'SecurityError')
      },
    })
  })
}

async function loseGraphics(page: Page) {
  await page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const graphics = canvas.getContext('webgl2')
    const switchOff = graphics?.getExtension('WEBGL_lose_context')
    if (!switchOff) {
      throw new Error('The browser cannot switch the graphics off')
    }
    switchOff.loseContext()
  })
}

const SHORTEST_VIEW_OF_LANDING = 800

function watchLandingView() {
  const watch = { landedAt: 0, resultAt: 0 }
  let wasRiding = false
  new MutationObserver(() => {
    const isRiding = document.querySelector('[aria-label="Balance"]') !== null
    if (wasRiding && !isRiding) {
      watch.landedAt ||= performance.now()
    }
    wasRiding = isRiding
    if (document.querySelector('[aria-labelledby="result-title"]')) {
      watch.resultAt ||= performance.now()
    }
  }).observe(document.body, { childList: true, subtree: true })
  return watch
}

test('the landing can be seen before the result of a training jump', async ({
  page,
}) => {
  await openTraining(page)
  const landingView = await page.evaluateHandle(watchLandingView)
  await page.locator('canvas').click()
  await expect(page.getByRole('region', { name: 'Result' })).toBeVisible({
    timeout: 60_000,
  })

  const { landedAt, resultAt } = await landingView.jsonValue()

  expect(landedAt).toBeGreaterThan(0)
  expect(resultAt - landedAt).toBeGreaterThan(SHORTEST_VIEW_OF_LANDING)
})

test('a jump ends with a result and the next one starts from the bar', async ({
  page,
}) => {
  const errors = collectErrors(page)
  await openTraining(page)
  await startHintOf(page).waitFor()

  await page.locator('canvas').click()
  await expect(takeOffHintOf(page)).toBeVisible()

  const result = page.getByRole('region', { name: 'Result' })
  await expect(result).toBeVisible({ timeout: 60_000 })
  await expect(result.getByText('none, no click at the edge')).toBeVisible()
  await expect(
    result.getByText('You did not click before the ground'),
  ).toBeVisible()

  await result.getByRole('button', { name: 'Jump again' }).click()
  await expect(result).toBeHidden()
  await expect(startHintOf(page)).toBeVisible()
  await expect(page.getByText('calm', { exact: true })).toBeVisible()
  expect(errors).toEqual([])
})

test('only the first training jump explains the shaking and the opening of the skis', async ({
  page,
}) => {
  const shakeHint = page.getByText(/^The skis shake/)
  const openingHint = page.getByText(/to open the skis$/)
  await openTraining(page)

  await page.locator('canvas').click()
  await expect(shakeHint).toBeVisible()
  await expect(openingHint).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('region', { name: 'Result' })).toBeVisible({
    timeout: 60_000,
  })
  await page.keyboard.press('Enter')
  await startHintOf(page).waitFor()
  await page.locator('canvas').click()

  await expect(takeOffHintOf(page)).toBeVisible()
  await expect(shakeHint).toBeHidden()
  await expect(page.getByText(/Before the ground push/)).toBeVisible({
    timeout: 30_000,
  })
  await expect(openingHint).toBeHidden()
})

test('a landed jump explains the flight in English and Polish', async ({
  page,
}) => {
  const hint = page.getByText(/Before the ground push the mouse and click/)
  await openTraining(page)
  await page.locator('canvas').click()
  await hint.waitFor({ timeout: 30_000 })
  await expect(async () => {
    await page.mouse.down()
    await page.mouse.up()
    await expect(hint).toBeHidden({ timeout: 200 })
  }).toPass({ intervals: [100] })

  const result = page.getByRole('region', { name: 'Result' })
  await expect(result).toBeVisible({ timeout: 60_000 })
  await expect(result.getByText('Balance in flight')).toHaveCount(1)

  await page.getByRole('button', { name: 'przełącz na polski' }).click()
  const polishResult = page.getByRole('region', { name: 'Wynik' })
  await expect(polishResult).toBeVisible()
  await expect(polishResult.getByText('Równowaga w locie')).toHaveCount(1)

  const distance = await polishResult
    .getByText(/^\d+,\d m$/)
    .first()
    .innerText()
  await polishResult.getByRole('button', { name: 'Jeszcze raz' }).click()
  const bestJump = page
    .getByRole('region', { name: 'Ranking' })
    .getByRole('listitem')
  await expect(bestJump).toHaveCount(1)
  await expect(bestJump).toContainText(distance)
})

test('the jump waits after the mouse is released with Escape', async ({
  page,
}) => {
  const speed = page.getByRole('definition').first()
  await openTraining(page)
  await page.locator('canvas').click()
  await expect(takeOffHintOf(page)).toBeVisible()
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

test('the jump stays paused when the browser refuses the mouse', async ({
  page,
}) => {
  const speed = page.getByRole('definition').first()
  const paused = page.getByRole('button', { name: 'Paused' })
  await page.goto('/')
  await page.locator('canvas').click()
  await expect(speed).not.toHaveText('0 km/h')
  await refuseNextPointerLock(page)

  await paused.click()
  await page.waitForTimeout(300)
  await expect(paused).toBeVisible()

  await paused.click()
  await page.waitForTimeout(300)
  await expect(paused).toBeHidden()
})

test('wind settings update the gauge while the jumper waits on the bar', async ({
  page,
}) => {
  await drawTheSameWindEveryTime(page)
  await openTraining(page)
  const wind = page.getByRole('combobox', { name: 'Wind' })

  await expect(wind.getByRole('option')).toHaveCount(8)
  await wind.selectOption('tailwind')
  await expect(
    page.getByText('tailwind', { exact: true }).and(page.locator('strong')),
  ).toBeVisible()
  await wind.selectOption('side')
  await expect(page.getByText('from the left', { exact: true })).toBeVisible()
  await expect(startHintOf(page)).toBeVisible()
})

test('a changing wind keeps updating the gauge before the jumper starts', async ({
  page,
}) => {
  await drawTheSameWindEveryTime(page)
  await openTraining(page)
  const speed = page.getByText(/^\d+\.\d m\/s$/)
  await expect(speed).toHaveText('0.0 m/s')

  await page.getByRole('combobox', { name: 'Wind' }).selectOption('changing')
  await expect(speed).not.toHaveText('0.0 m/s')
  const firstReading = await speed.innerText()
  await expect(speed).not.toHaveText(firstReading)
  await expect(startHintOf(page)).toBeVisible()
})

test('the game keeps its state while the window is too small', async ({
  page,
}) => {
  const speed = page.getByRole('definition').first()
  const notice = page.getByText('The game needs a larger window')
  await openTraining(page)
  await page.getByRole('combobox', { name: 'Wind' }).selectOption('changing')
  await page.locator('canvas').click()
  await expect(speed).not.toHaveText('0 km/h')

  await page.setViewportSize({ width: 1000, height: 700 })
  await expect(notice).toBeVisible()
  await page.setViewportSize({ width: 1280, height: 720 })

  await expect(notice).toBeHidden()
  await expect(page.getByRole('button', { name: 'Paused' })).toBeVisible()
  await expect(speed).not.toHaveText('0 km/h')
})

test('the game opens when the browser blocks the storage', async ({ page }) => {
  await blockStorage(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'przełącz na polski' }).click()

  await expect(page.getByText('Kliknij, aby ruszyć z belki')).toBeVisible()
})

test('lost graphics show a message with a way out', async ({ page }) => {
  await page.goto('/')
  await startHintOf(page).waitFor()

  await loseGraphics(page)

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

test('the flight position is shown only in a training jump', async ({
  page,
}) => {
  const position = page.getByRole('img', { name: 'Flight position' })
  const flightHint = page.getByText(
    /Before the ground push the mouse and click/,
  )
  await openTraining(page)
  await page.locator('canvas').click()
  await expect(flightHint).toBeVisible({ timeout: 30_000 })
  await expect(position).toBeHidden()

  await page.reload()
  await chooseMode(page, 'Training')
  await page.getByRole('switch', { name: 'Show the flight position' }).click()
  await page.locator('canvas').click()
  await expect(flightHint).toBeVisible({ timeout: 30_000 })
  await expect(position).toBeVisible()
  await expect(
    page.getByText('Pull the mouse back', { exact: true }),
  ).toBeVisible()
})

test('the click mark shows how far from the edge the click was', async ({
  page,
}) => {
  const result = page.getByRole('region', { name: 'Result' })
  const strip = result.getByRole('img', { name: 'Where you clicked' })
  await openTraining(page)
  await page.getByRole('switch', { name: 'Click mark on the inrun' }).click()
  await page.locator('canvas').click()
  await page.waitForTimeout(2000)
  await page.mouse.down()
  await page.mouse.up()

  await expect(result).toBeVisible({ timeout: 60_000 })
  await expect(
    result.getByText(/ms too early, \d+\.\d m before the edge, no push/),
  ).toBeVisible()
  await expect(strip).toBeVisible()
  await expect(result.getByText(/^\d+\.\d m$/).first()).toBeInViewport({
    ratio: 1,
  })

  await result.getByRole('button', { name: 'Jump again' }).click()
  await page.getByRole('switch', { name: 'Click mark on the inrun' }).click()
  await page.locator('canvas').click()
  await page.waitForTimeout(2000)
  await page.mouse.down()
  await page.mouse.up()
  await expect(result).toBeVisible({ timeout: 60_000 })
  await expect(result.getByText(/no push/)).toBeVisible()
  await expect(strip).toBeHidden()
})
