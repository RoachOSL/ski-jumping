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

function simulatePointerLock() {
  let lockedElement: Element | null = null
  const setLocked = (element: Element | null) => {
    lockedElement = element
    document.dispatchEvent(new Event('pointerlockchange'))
  }
  Object.defineProperty(document, 'pointerLockElement', {
    get: () => lockedElement,
  })
  Element.prototype.requestPointerLock = function () {
    setLocked(this)
    return Promise.resolve()
  }
  document.exitPointerLock = () => setLocked(null)
}

function watchFlightHelp() {
  const watch = { wasShown: false }
  new MutationObserver(() => {
    watch.wasShown ||=
      document.querySelector('[aria-label="Flight position"]') !== null ||
      document.body.innerText.includes('Before the ground push the mouse')
  }).observe(document.body, { childList: true, subtree: true })
  return watch
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(simulatePointerLock)
})

test('a jump ends with a result and the next one starts from the bar', async ({
  page,
}) => {
  const errors = collectErrors(page)
  await page.goto('/')
  await page.getByText('Click to leave the bar').waitFor()

  await page.locator('canvas').click()
  await expect(page.getByText('Click on the red line')).toBeVisible()

  const result = page.getByRole('region', { name: 'Result' })
  await expect(result).toBeVisible({ timeout: 60_000 })
  await expect(result.getByText('none, no click at the edge')).toBeVisible()
  await expect(
    result.getByText('You did not click before the ground'),
  ).toBeVisible()
  await expect(result.getByText(/of the flight you/)).toHaveCount(0)

  await result.getByRole('button', { name: 'Jump again' }).click()
  await expect(result).toBeHidden()
  await expect(page.getByText('Click to leave the bar')).toBeVisible()
  await expect(page.getByText('calm', { exact: true })).toBeVisible()
  expect(errors).toEqual([])
})

test('a landed jump explains the flight in English and Polish', async ({
  page,
}) => {
  const hint = page.getByText(/Before the ground push the mouse and click/)
  await page.goto('/')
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
    .getByRole('region', { name: 'Twoje najlepsze skoki' })
    .getByRole('listitem')
  await expect(bestJump).toHaveCount(1)
  await expect(bestJump).toContainText(distance)
})

test('the jump waits after the mouse is released with Escape', async ({
  page,
}) => {
  const speed = page.getByRole('definition').first()
  await page.goto('/')
  await page.locator('canvas').click()
  await expect(page.getByText('Click on the red line')).toBeVisible()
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
  await page.evaluate(() => {
    const allowLock = Element.prototype.requestPointerLock
    Element.prototype.requestPointerLock = function () {
      Element.prototype.requestPointerLock = allowLock
      return Promise.reject(new DOMException('Too soon', 'SecurityError'))
    }
    document.exitPointerLock()
  })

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
  await page.goto('/')
  const wind = page.getByRole('combobox', { name: 'Wind preset' })

  await expect(wind.getByRole('option')).toHaveCount(7)
  await wind.selectOption('tailwind')
  await expect(
    page.getByText('tailwind', { exact: true }).and(page.locator('strong')),
  ).toBeVisible()
  await wind.selectOption('side')
  await expect(page.getByText('from the left', { exact: true })).toBeVisible()
  await expect(page.getByText('Click to leave the bar')).toBeVisible()
})

test('changing wind keeps updating the gauge before the jumper starts', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0.001
  })
  await page.goto('/')
  const speed = page.getByText(/^\d+\.\d m\/s$/)
  await expect(speed).toHaveText('0.0 m/s')

  await page
    .getByRole('combobox', { name: 'Wind preset' })
    .selectOption('gusts')
  await expect(speed).not.toHaveText('0.0 m/s')
  const firstReading = await speed.innerText()
  await expect(speed).not.toHaveText(firstReading)
  await expect(page.getByText('Click to leave the bar')).toBeVisible()
})

test('the game keeps its state while the window is too small', async ({
  page,
}) => {
  const speed = page.getByRole('definition').first()
  const notice = page.getByText('The game needs a larger window')
  await page.goto('/')
  await page
    .getByRole('combobox', { name: 'Wind preset' })
    .selectOption('gusts')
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
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new DOMException('Blocked', 'SecurityError')
      },
    })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'przełącz na polski' }).click()

  await expect(page.getByText('Kliknij, aby ruszyć z belki')).toBeVisible()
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

test('the flight position is shown only in a training jump', async ({
  page,
}) => {
  const position = page.getByRole('img', { name: 'Flight position' })
  const flightHint = page.getByText(
    /Before the ground push the mouse and click/,
  )
  await page.goto('/')
  await page.locator('canvas').click()
  await expect(flightHint).toBeVisible({ timeout: 30_000 })
  await expect(position).toBeHidden()

  await page.reload()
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
  await page.goto('/')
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

test('a competition jump has no training help and training keeps its settings', async ({
  page,
}) => {
  await page.goto('/')
  await page
    .getByRole('combobox', { name: 'Wind preset' })
    .selectOption('tailwind')
  const windSpeed = page.getByText(/^\d+\.\d m\/s$/)
  await expect(windSpeed).toHaveText('1.5 m/s')
  await page.getByRole('switch', { name: 'Show the flight position' }).click()
  await page.getByRole('button', { name: 'Competition' }).click()
  await expect(windSpeed).toHaveText('0.5 m/s')

  const leaders = page.getByRole('region', {
    name: 'Leaders of the competition',
  })
  await expect(leaders).toBeVisible()
  await expect(leaders.getByRole('listitem')).toHaveCount(5)
  await expect(leaders.getByText('129.0 m')).toBeVisible()
  await expect(
    page.getByRole('region', { name: 'Your best jumps' }),
  ).toBeHidden()
  await expect(page.getByRole('combobox', { name: 'Wind preset' })).toBeHidden()

  const flightHelp = await page.evaluateHandle(watchFlightHelp)
  await page.locator('canvas').click()
  await expect(page.getByRole('img', { name: 'Balance' })).toBeVisible({
    timeout: 30_000,
  })
  await expect(page.getByText('Click on the red line')).toHaveCount(0)

  const result = page.getByRole('region', { name: 'Result' })
  await expect(result).toBeVisible({ timeout: 60_000 })
  expect(await flightHelp.evaluate(({ wasShown }) => wasShown)).toBe(false)

  await result.getByRole('button', { name: 'Jump again' }).click()
  await expect(leaders).toBeVisible()
  await expect(windSpeed).toHaveText('0.5 m/s')

  await page.getByRole('button', { name: 'Training' }).click()
  await expect(windSpeed).toHaveText('1.5 m/s')
  await expect(page.getByRole('combobox', { name: 'Wind preset' })).toHaveValue(
    'tailwind',
  )
  await expect(
    page.getByRole('switch', { name: 'Show the flight position' }),
  ).toBeChecked()
})

test('the key R starts a training jump again, but not a competition jump', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('canvas').click()
  await expect(page.getByText('Start again')).toBeVisible()
  await page.waitForFunction(() => document.pointerLockElement !== null)

  await page.keyboard.press('r')
  await page.waitForFunction(() => document.pointerLockElement === null)
  await expect(page.getByText('Click to leave the bar')).toBeVisible()
  await expect(page.getByText('Start again')).toBeHidden()

  await page.getByRole('button', { name: 'Competition' }).click()
  await page.locator('canvas').click()
  await expect(page.getByRole('img', { name: 'Balance' })).toBeVisible({
    timeout: 30_000,
  })
  await expect(page.getByText('Start again')).toHaveCount(0)

  await page.keyboard.press('r')
  await expect(page.getByRole('img', { name: 'Balance' })).toBeVisible()
  await expect(page.getByText('Click to leave the bar')).toHaveCount(0)
})
