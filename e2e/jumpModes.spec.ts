import type { Page } from '@playwright/test'
import { expect, test } from './gameTest.ts'
import {
  chooseMode,
  jumpAndReadJudges,
  leaveTheBar,
  openTraining,
  resultOf,
} from './jumpSteps.ts'

function watchFlightHelp() {
  const watch = { wasShown: false }
  new MutationObserver(() => {
    watch.wasShown ||=
      document.querySelector('[aria-label="Flight position"]') !== null ||
      document.body.innerText.includes('Before the ground push the mouse')
  }).observe(document.body, { childList: true, subtree: true })
  return watch
}

const BESIDE_THE_BUTTON = { x: 400, y: 200 }
const STRONG_MEDIUM_WIND = 0.15
const WEAK_MEDIUM_WIND = 0.55
const STRONG_FREE_JUMP_WIND = 0.2
const WEAK_FREE_JUMP_WIND = 0.22
const WEAK_GUST = 0.85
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

async function startNextJump(page: Page) {
  await page.keyboard.press('Enter')
  await expect(resultOf(page)).toBeHidden()
}

function bestFreeJumpsOf(page: Page) {
  return page.getByRole('region', { name: 'Your best free jumps' })
}

test('the game starts with a free jump without the training panels', async ({
  page,
}) => {
  const wind = page.getByRole('combobox', { name: 'Wind' })
  await page.goto('/')

  await expect(bestFreeJumpsOf(page)).toBeVisible()
  await expect(wind).toBeHidden()

  await chooseMode(page, 'Training')

  await expect(wind).toBeVisible()
  await expect(bestFreeJumpsOf(page)).toBeHidden()
})

test('the first free jump has a drawn wind', async ({ page }) => {
  await page.addInitScript((drawn) => {
    Math.random = () => drawn
  }, STRONG_FREE_JUMP_WIND)

  await page.goto('/')

  await expect(windSpeedOf(page)).toHaveText(STRONG_SPEED)
})

test('every change to the free jump draws its own wind', async ({ page }) => {
  await openTraining(page)
  await drawNextWindFrom(page, STRONG_FREE_JUMP_WIND)
  await chooseMode(page, 'Free jump')
  await expect(windSpeedOf(page)).toHaveText(STRONG_SPEED)

  await chooseMode(page, 'Training')
  await drawNextWindFrom(page, WEAK_FREE_JUMP_WIND)
  await chooseMode(page, 'Free jump')

  await expect(windSpeedOf(page)).toHaveText(WEAK_SPEED)
})

test('training keeps its settings during a free jump', async ({ page }) => {
  const wind = page.getByRole('combobox', { name: 'Wind' })
  const position = page.getByRole('switch', {
    name: 'Show the flight position',
  })
  await openTraining(page)
  await wind.selectOption('tailwind')
  await position.click()

  await chooseMode(page, 'Free jump')
  await chooseMode(page, 'Training')

  await expect(wind).toHaveValue('tailwind')
  await expect(position).toBeChecked()
})

test('the drawn wind stays after a free jump', async ({ page }) => {
  await openTraining(page)
  await chooseStrongMediumWind(page)
  await drawNextWindFrom(page, WEAK_FREE_JUMP_WIND)

  await chooseMode(page, 'Free jump')
  await expect(windSpeedOf(page)).toHaveText(WEAK_SPEED)
  await chooseMode(page, 'Training')

  await expect(windSpeedOf(page)).toHaveText(STRONG_SPEED)
})

test('the drawn wind stays when the jump starts again', async ({ page }) => {
  await openTraining(page)
  await chooseStrongMediumWind(page)
  await leaveTheBar(page)

  await page.keyboard.press('r')
  await expect(page.getByText('Click to leave the bar')).toBeVisible()
  await clearWindSpeed(page)

  await expect(windSpeedOf(page)).toHaveText(STRONG_SPEED)
})

test('a free jump gives no training help', async ({ page }) => {
  await openTraining(page)
  await page.getByRole('switch', { name: 'Show the flight position' }).click()
  await chooseMode(page, 'Free jump')
  const flightHelp = await page.evaluateHandle(watchFlightHelp)

  await leaveTheBar(page)
  await expect(page.getByText('Click on the red line')).toHaveCount(0)
  await expect(resultOf(page)).toBeVisible({
    timeout: 60_000,
  })

  expect(await flightHelp.evaluate(({ wasShown }) => wasShown)).toBe(false)
})

test('a fall in a free jump is shown with the marks of the judges', async ({
  page,
}) => {
  const result = resultOf(page)
  await page.goto('/')
  await leaveTheBar(page)

  await expect(result).toBeVisible({ timeout: 60_000 })
  await expect(result.getByText('Fall', { exact: true })).toBeVisible()
  await expect(
    result.getByRole('list', { name: 'Judges’ marks' }).getByRole('listitem'),
  ).toHaveCount(5)
})

test('the judges stay the same for the next free jump', async ({ page }) => {
  await page.goto('/')
  const judges = await jumpAndReadJudges(page)

  await startNextJump(page)

  expect(await jumpAndReadJudges(page)).toEqual(judges)
})

test('every change to the free jump draws its own judges', async ({ page }) => {
  await openTraining(page)
  await drawNextWindFrom(page, STRONG_FREE_JUMP_WIND)
  await chooseMode(page, 'Free jump')
  const judges = await jumpAndReadJudges(page)

  await startNextJump(page)
  await chooseMode(page, 'Training')
  await drawNextWindFrom(page, WEAK_FREE_JUMP_WIND)
  await chooseMode(page, 'Free jump')

  expect(await jumpAndReadJudges(page)).not.toEqual(judges)
})

async function landFreeJump(page: Page) {
  const result = resultOf(page)
  await openTraining(page)
  await drawNextWindFrom(page, WEAK_FREE_JUMP_WIND)
  await chooseMode(page, 'Free jump')
  await leaveTheBar(page)
  await expect(async () => {
    await page.mouse.down()
    await page.mouse.up()
    await expect(result).toBeVisible({ timeout: 100 })
  }).toPass({ intervals: [100], timeout: 60_000 })
  await expect(result.getByText('New longest jump')).toBeVisible()
  await result.getByRole('button', { name: 'Next' }).click()
}

test('a landed free jump is on the list of the best free jumps', async ({
  page,
}) => {
  await landFreeJump(page)

  await expect(bestFreeJumpsOf(page).getByRole('listitem')).toHaveCount(1)
})

test('a landed free jump is not on the training list', async ({ page }) => {
  await landFreeJump(page)

  await chooseMode(page, 'Training')

  await expect(
    page.getByRole('region', { name: 'Your best jumps' }).getByRole('listitem'),
  ).toHaveCount(0)
})

test('the next free jump keeps the drawn wind', async ({ page }) => {
  await openTraining(page)
  await drawNextWindFrom(page, STRONG_FREE_JUMP_WIND)
  await chooseMode(page, 'Free jump')
  await drawNextWindFrom(page, WEAK_FREE_JUMP_WIND)
  await leaveTheBar(page)
  await page.getByRole('button', { name: 'Next' }).click({ timeout: 60_000 })

  await expect(bestFreeJumpsOf(page)).toBeVisible()
  await expect(windSpeedOf(page)).toHaveText(STRONG_SPEED)
})

async function trainInStrongWindOfCompetition(page: Page) {
  await openTraining(page)
  await drawNextWindFrom(page, STRONG_FREE_JUMP_WIND)
  await page
    .getByRole('combobox', { name: 'Wind' })
    .selectOption({ label: 'As in a competition' })
  await expect(windSpeedOf(page)).toHaveText(STRONG_SPEED)
  await drawNextWindFrom(page, WEAK_FREE_JUMP_WIND)
  await leaveTheBar(page)
}

test('training in the wind of a competition draws a new day after a jump', async ({
  page,
}) => {
  await trainInStrongWindOfCompetition(page)

  await page
    .getByRole('button', { name: 'Jump again' })
    .click({ timeout: 60_000 })

  await expect(page.getByRole('combobox', { name: 'Wind' })).toHaveValue(
    'competition',
  )
  await expect(windSpeedOf(page)).toHaveText(WEAK_SPEED)
})

test('a restarted training jump keeps the drawn wind of a competition', async ({
  page,
}) => {
  await trainInStrongWindOfCompetition(page)
  await page.waitForFunction(() => document.pointerLockElement !== null)

  await page.keyboard.press('r')

  await expect(page.getByText('Click to leave the bar')).toBeVisible()
  await clearWindSpeed(page)
  await expect(windSpeedOf(page)).toHaveText(STRONG_SPEED)
})

for (const mode of ['Free jump', 'Training'] as const) {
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

async function trainInStrongGust(page: Page) {
  await openTraining(page)
  await page.evaluate(
    ({ day, strongGust }) => {
      const draws = [day]
      Math.random = () => draws.shift() ?? strongGust
    },
    { day: 0.2, strongGust: 0.8 },
  )
  await page.getByRole('combobox', { name: 'Wind' }).selectOption('changing')
  await expect(windSpeedOf(page)).toHaveText(STRONG_SPEED)
  await drawNextWindFrom(page, WEAK_GUST)
  await leaveTheBar(page)
}

test('a restarted jump has the same gusts', async ({ page }) => {
  await trainInStrongGust(page)
  await page.waitForFunction(() => document.pointerLockElement !== null)

  await page.keyboard.press('r')

  await expect(page.getByText('Click to leave the bar')).toBeVisible()
  await clearWindSpeed(page)
  await expect(windSpeedOf(page)).toHaveText(STRONG_SPEED, { timeout: 1500 })
})

test('the key R starts a training jump again', async ({ page }) => {
  await openTraining(page)
  await leaveTheBar(page)
  await expect(page.getByText('Start again')).toBeVisible()
  await page.waitForFunction(() => document.pointerLockElement !== null)

  await page.keyboard.press('r')

  await expect(page.getByText('Click to leave the bar')).toBeVisible()
  await expect(page.getByText('Start again')).toBeHidden()
  await page.waitForFunction(() => document.pointerLockElement === null)
})

test('the key R does nothing in a free jump', async ({ page }) => {
  const speed = page.getByRole('definition').first()
  await page.goto('/')
  await leaveTheBar(page)
  await expect(page.getByText('Start again')).toHaveCount(0)

  await page.keyboard.press('r')

  const speedAfterKey = await speed.innerText()
  await expect(speed).not.toHaveText(speedAfterKey)
  await expect(page.getByRole('img', { name: 'Balance' })).toBeVisible()
})
