import type { Page } from '@playwright/test'
import { expect, test } from './gameTest.ts'

function watchFlightHelp() {
  const watch = { wasShown: false }
  new MutationObserver(() => {
    watch.wasShown ||=
      document.querySelector('[aria-label="Flight position"]') !== null ||
      document.body.innerText.includes('Before the ground push the mouse')
  }).observe(document.body, { childList: true, subtree: true })
  return watch
}

async function chooseMode(page: Page, name: 'Competition' | 'Training') {
  await page.getByRole('button', { name }).click()
}

async function leaveTheBar(page: Page) {
  await page.locator('canvas').click()
  await expect(page.getByRole('img', { name: 'Balance' })).toBeVisible({
    timeout: 30_000,
  })
}

const BESIDE_THE_BUTTON = { x: 400, y: 200 }
const STRONG_MEDIUM_WIND = 0.15
const WEAK_MEDIUM_WIND = 0.55
const STRONG_COMPETITION_WIND = 0.2
const WEAK_COMPETITION_WIND = 0.22
const STRONG_SPEED = /^(1\.[5-9]|2\.\d) m\/s$/
const WEAK_SPEED = /^(0\.[1-9]|1\.0) m\/s$/

async function drawNextWindFrom(page: Page, value: number) {
  await page.evaluate((drawn) => {
    Math.random = () => drawn
  }, value)
}

async function chooseStrongMediumWind(page: Page) {
  await drawNextWindFrom(page, STRONG_MEDIUM_WIND)
  await page.getByRole('combobox', { name: 'Wind' }).selectOption('medium')
  await drawNextWindFrom(page, WEAK_MEDIUM_WIND)
}

function windSpeedOf(page: Page) {
  return page.getByText(/^\d+\.\d m\/s$/)
}

async function clearWindSpeed(page: Page) {
  const number = windSpeedOf(page).locator('span').first()
  await number.evaluate((element) => {
    element.textContent = ''
  })
}

function resultOf(page: Page) {
  return page.getByRole('region', { name: 'Result' })
}

async function jumpAndReadJudges(page: Page) {
  const flags = resultOf(page)
    .getByRole('list', { name: 'Judges’ marks' })
    .getByRole('img')
  await leaveTheBar(page)
  await expect(flags).toHaveCount(5, { timeout: 60_000 })
  return flags.evaluateAll((images) =>
    images.map((image) => image.getAttribute('aria-label')),
  )
}

async function startNextJump(page: Page) {
  await page.keyboard.press('Enter')
  await expect(resultOf(page)).toBeHidden()
}

function leadersOf(page: Page) {
  return page.getByRole('region', { name: 'Leaders of the competition' })
}

test('a competition shows the leaders instead of the training panels', async ({
  page,
}) => {
  const bestJumps = page.getByRole('region', { name: 'Your best jumps' })
  const wind = page.getByRole('combobox', { name: 'Wind' })
  await page.goto('/')
  await expect(bestJumps).toBeVisible()
  await expect(wind).toBeVisible()

  await chooseMode(page, 'Competition')

  await expect(leadersOf(page).getByRole('listitem')).toHaveCount(5)
  await expect(bestJumps).toBeHidden()
  await expect(wind).toBeHidden()
})

test('a strong headwind asks for a longer jump to lead', async ({ page }) => {
  await page.goto('/')
  await drawNextWindFrom(page, STRONG_COMPETITION_WIND)
  await chooseMode(page, 'Competition')

  await expect(leadersOf(page)).toContainText(
    /To lead you need about\s*13[3-9]\.\d m/,
  )
})

test('every competition draws its own wind', async ({ page }) => {
  await page.goto('/')
  await drawNextWindFrom(page, STRONG_COMPETITION_WIND)
  await chooseMode(page, 'Competition')
  await expect(windSpeedOf(page)).toHaveText(STRONG_SPEED)

  await chooseMode(page, 'Training')
  await drawNextWindFrom(page, WEAK_COMPETITION_WIND)
  await chooseMode(page, 'Competition')

  await expect(windSpeedOf(page)).toHaveText(WEAK_SPEED)
})

test('training keeps its settings during a competition', async ({ page }) => {
  const wind = page.getByRole('combobox', { name: 'Wind' })
  const position = page.getByRole('switch', {
    name: 'Show the flight position',
  })
  await page.goto('/')
  await wind.selectOption('tailwind')
  await position.click()

  await chooseMode(page, 'Competition')
  await chooseMode(page, 'Training')

  await expect(wind).toHaveValue('tailwind')
  await expect(position).toBeChecked()
})

test('the drawn wind stays after a competition', async ({ page }) => {
  await page.goto('/')
  await chooseStrongMediumWind(page)
  await drawNextWindFrom(page, WEAK_COMPETITION_WIND)

  await chooseMode(page, 'Competition')
  await expect(windSpeedOf(page)).toHaveText(WEAK_SPEED)
  await chooseMode(page, 'Training')

  await expect(windSpeedOf(page)).toHaveText(STRONG_SPEED)
})

test('the drawn wind stays when the jump starts again', async ({ page }) => {
  await page.goto('/')
  await chooseStrongMediumWind(page)
  await leaveTheBar(page)

  await page.keyboard.press('r')
  await expect(page.getByText('Click to leave the bar')).toBeVisible()
  await clearWindSpeed(page)

  await expect(windSpeedOf(page)).toHaveText(STRONG_SPEED)
})

test('a competition jump gives no training help', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('switch', { name: 'Show the flight position' }).click()
  await chooseMode(page, 'Competition')
  const flightHelp = await page.evaluateHandle(watchFlightHelp)

  await leaveTheBar(page)
  await expect(page.getByText('Click on the red line')).toHaveCount(0)
  await expect(resultOf(page)).toBeVisible({
    timeout: 60_000,
  })

  expect(await flightHelp.evaluate(({ wasShown }) => wasShown)).toBe(false)
})

test('a fall in a competition is shown with the marks of the judges', async ({
  page,
}) => {
  const result = resultOf(page)
  await page.goto('/')
  await chooseMode(page, 'Competition')
  await leaveTheBar(page)

  await expect(result).toBeVisible({ timeout: 60_000 })
  await expect(result.getByText('Fall', { exact: true })).toBeVisible()
  await expect(
    result.getByRole('list', { name: 'Judges’ marks' }).getByRole('listitem'),
  ).toHaveCount(5)
})

test('the judges stay the same for every jump of a competition', async ({
  page,
}) => {
  await page.goto('/')
  await chooseMode(page, 'Competition')
  const judges = await jumpAndReadJudges(page)

  await startNextJump(page)

  expect(await jumpAndReadJudges(page)).toEqual(judges)
})

test('every competition draws its own judges', async ({ page }) => {
  await page.goto('/')
  await drawNextWindFrom(page, STRONG_COMPETITION_WIND)
  await chooseMode(page, 'Competition')
  const judges = await jumpAndReadJudges(page)

  await startNextJump(page)
  await chooseMode(page, 'Training')
  await drawNextWindFrom(page, WEAK_COMPETITION_WIND)
  await chooseMode(page, 'Competition')

  expect(await jumpAndReadJudges(page)).not.toEqual(judges)
})

test('a landed competition jump is not on the training list', async ({
  page,
}) => {
  const result = resultOf(page)
  await page.goto('/')
  await drawNextWindFrom(page, WEAK_COMPETITION_WIND)
  await chooseMode(page, 'Competition')
  await leaveTheBar(page)
  await expect(async () => {
    await page.mouse.down()
    await page.mouse.up()
    await expect(result).toBeVisible({ timeout: 100 })
  }).toPass({ intervals: [100], timeout: 60_000 })
  await expect(result.getByText('New longest jump')).toBeVisible()

  await result.getByRole('button', { name: 'Next' }).click()
  await chooseMode(page, 'Training')

  await expect(
    page.getByRole('region', { name: 'Your best jumps' }).getByRole('listitem'),
  ).toHaveCount(0)
})

test('the next jump of a competition keeps the drawn wind', async ({
  page,
}) => {
  await page.goto('/')
  await drawNextWindFrom(page, STRONG_COMPETITION_WIND)
  await chooseMode(page, 'Competition')
  await drawNextWindFrom(page, WEAK_COMPETITION_WIND)
  await leaveTheBar(page)
  await page.getByRole('button', { name: 'Next' }).click({ timeout: 60_000 })

  await expect(leadersOf(page)).toBeVisible()
  await expect(windSpeedOf(page)).toHaveText(STRONG_SPEED)
})

for (const mode of ['Competition', 'Training'] as const) {
  test(`Enter goes on from the result after a click beside the button: ${mode}`, async ({
    page,
  }) => {
    const result = resultOf(page)
    await page.goto('/')
    await chooseMode(page, mode)
    await leaveTheBar(page)
    await expect(result).toBeVisible({ timeout: 60_000 })
    await page.mouse.click(BESIDE_THE_BUTTON.x, BESIDE_THE_BUTTON.y)

    await page.keyboard.press('Enter')

    await expect(result).toBeHidden()
    await expect(page.getByText('Click to leave the bar')).toBeVisible()
  })
}

test('the key R starts a training jump again', async ({ page }) => {
  await page.goto('/')
  await leaveTheBar(page)
  await expect(page.getByText('Start again')).toBeVisible()
  await page.waitForFunction(() => document.pointerLockElement !== null)

  await page.keyboard.press('r')

  await expect(page.getByText('Click to leave the bar')).toBeVisible()
  await expect(page.getByText('Start again')).toBeHidden()
  await page.waitForFunction(() => document.pointerLockElement === null)
})

test('the key R does nothing in a competition jump', async ({ page }) => {
  const speed = page.getByRole('definition').first()
  await page.goto('/')
  await chooseMode(page, 'Competition')
  await leaveTheBar(page)
  await expect(page.getByText('Start again')).toHaveCount(0)

  await page.keyboard.press('r')

  const speedAfterKey = await speed.innerText()
  await expect(speed).not.toHaveText(speedAfterKey)
  await expect(page.getByRole('img', { name: 'Balance' })).toBeVisible()
})
