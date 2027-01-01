import type { Page } from '@playwright/test'
import { expect, fixEveryDraw, test } from './gameTest.ts'
import {
  chooseMode,
  leaveTheBar,
  openCompetition,
  resultOf,
  skipToOwnJump,
  START_HINT,
  startHintOf,
  startWindowOf,
} from './jumpSteps.ts'

const ONE_RIVAL_BEFORE_PLAYER = 0.85
const TWO_RIVALS_BEFORE_PLAYER = 0.35
const LONGER_THAN_RESULT_VIEW_MILLISECONDS = 6000
const BESIDE_THE_TABLE = { x: 100, y: 400 }
const PROMISE_TURNS_BEFORE_NEXT_FRAME = 100
const SHORTEST_OWN_JUMP_MILLISECONDS = 6000
const LONG_ENOUGH_TO_LEAVE_THE_BAR_MILLISECONDS = 1500

async function startCompetition(page: Page, draw: number) {
  await fixEveryDraw(page, draw)
  await page.goto('/')
  await openCompetition(page)
}

async function skipJump(page: Page) {
  await page.getByRole('button', { name: 'Skip this jump' }).click()
}

async function clickAsSoonAsOwnTurnComes(page: Page) {
  await page.locator('canvas').evaluate((canvas, startHint) => {
    new MutationObserver((_, observer) => {
      if (document.body.innerText.includes(startHint)) {
        observer.disconnect()
        canvas.dispatchEvent(
          new PointerEvent('pointerdown', { button: 0, bubbles: true }),
        )
      }
    }).observe(document.body, { childList: true, subtree: true })
  }, START_HINT)
}

async function startAndLoseFocusBeforeFirstFrame(page: Page) {
  await startWindowOf(page)
    .getByRole('button', { name: 'Start' })
    .evaluate(async (button: HTMLElement, promiseTurns) => {
      button.click()
      for (let turn = 0; turn < promiseTurns; turn += 1) {
        await Promise.resolve()
      }
      window.dispatchEvent(new Event('blur'))
    }, PROMISE_TURNS_BEFORE_NEXT_FRAME)
}

async function chooseHighestSpeed(page: Page) {
  await page.getByRole('button', { name: '×4' }).click()
}

test('a skipped jump has the same result as a watched one', async ({
  page,
}) => {
  await startCompetition(page, ONE_RIVAL_BEFORE_PLAYER)
  await skipJump(page)
  const skippedResult = await resultOf(page).innerText()

  await page.reload()
  await openCompetition(page)
  await chooseHighestSpeed(page)
  await expect(resultOf(page)).toBeVisible({ timeout: 60_000 })

  expect(await resultOf(page).innerText()).toBe(skippedResult)
})

test('the balance gauge is hidden during the jump of a rival', async ({
  page,
}) => {
  await startCompetition(page, ONE_RIVAL_BEFORE_PLAYER)

  await expect(page.getByText('km/h')).toBeVisible({ timeout: 30_000 })

  await expect(page.getByRole('img', { name: 'Balance' })).toBeHidden()
})

test('the next rival jumps after the result of the previous one', async ({
  page,
}) => {
  await startCompetition(page, TWO_RIVALS_BEFORE_PLAYER)
  const rival = page.getByRole('heading', { level: 2 }).first()
  const firstRival = await rival.innerText()
  await skipJump(page)
  await expect(resultOf(page)).toBeVisible()

  await page.keyboard.press('Enter')

  await expect(
    page.getByRole('button', { name: 'Skip this jump' }),
  ).toBeVisible()
  await expect(rival).not.toHaveText(firstRival)
})

test('no button takes the place of "Skip this jump" after a click on it', async ({
  page,
}) => {
  await startCompetition(page, TWO_RIVALS_BEFORE_PLAYER)
  const skip = page.getByRole('button', { name: 'Skip this jump' })
  const centre = await skip.evaluate((button) => {
    const { x, y, width, height } = button.getBoundingClientRect()
    return { x: x + width / 2, y: y + height / 2 }
  })

  await page.mouse.click(centre.x, centre.y)
  await expect(resultOf(page)).toBeVisible()

  const buttonInItsPlace = await page.evaluate(
    ({ x, y }) =>
      document.elementFromPoint(x, y)?.closest('button')?.textContent ?? null,
    centre,
  )
  expect(buttonInItsPlace).toBeNull()
})

test('the next rival starts without a key when the window has focus', async ({
  page,
}) => {
  await startCompetition(page, TWO_RIVALS_BEFORE_PLAYER)
  const rival = page.getByRole('heading', { level: 2 }).first()
  const firstRival = await rival.innerText()
  await skipJump(page)
  await expect(resultOf(page)).toBeVisible()

  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await page.waitForTimeout(LONGER_THAN_RESULT_VIEW_MILLISECONDS)
  await expect(resultOf(page)).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))

  await expect(resultOf(page)).toBeHidden({ timeout: 15_000 })
  await expect(rival).not.toHaveText(firstRival)
})

test('the own turn comes by itself after the jump of a rival', async ({
  page,
}) => {
  await startCompetition(page, ONE_RIVAL_BEFORE_PLAYER)
  await skipJump(page)
  await expect(resultOf(page)).toBeVisible()

  await expect(startHintOf(page)).toBeVisible({
    timeout: 15_000,
  })
})

test('a late click on "Next" does not start the own jump', async ({ page }) => {
  await startCompetition(page, ONE_RIVAL_BEFORE_PLAYER)
  await skipJump(page)
  await clickAsSoonAsOwnTurnComes(page)

  await expect(startHintOf(page)).toBeVisible({ timeout: 15_000 })
  await page.waitForTimeout(LONG_ENOUGH_TO_LEAVE_THE_BAR_MILLISECONDS)

  await expect(startHintOf(page)).toBeVisible()
})

test('the skipped rivals are in the table', async ({ page }) => {
  await startCompetition(page, TWO_RIVALS_BEFORE_PLAYER)

  await skipToOwnJump(page)

  await expect(
    page
      .getByRole('region', { name: 'Round 1: the best so far' })
      .getByRole('img'),
  ).toHaveCount(2)
})

test('the speed of watching does not change the own jump', async ({ page }) => {
  await startCompetition(page, ONE_RIVAL_BEFORE_PLAYER)
  await chooseHighestSpeed(page)
  await skipToOwnJump(page)

  const start = Date.now()
  await leaveTheBar(page)
  await expect(resultOf(page)).toBeVisible({ timeout: 60_000 })

  expect(Date.now() - start).toBeGreaterThan(SHORTEST_OWN_JUMP_MILLISECONDS)
})

test('a jump of a rival waits when the window loses focus right at its start', async ({
  page,
}) => {
  await fixEveryDraw(page, ONE_RIVAL_BEFORE_PLAYER)
  await page.goto('/')

  await chooseMode(page, 'Competition')
  await startAndLoseFocusBeforeFirstFrame(page)

  await expect(page.getByRole('button', { name: 'Paused' })).toBeVisible()
})

test('the second rival sees about how far they have to jump to lead', async ({
  page,
}) => {
  await startCompetition(page, TWO_RIVALS_BEFORE_PLAYER)
  await skipJump(page)
  await expect(resultOf(page)).toBeVisible()
  await page.keyboard.press('Enter')

  const watchPanel = page
    .getByRole('region')
    .filter({ has: page.getByRole('button', { name: 'Skip this jump' }) })
  await expect(watchPanel).toContainText('To lead you need about')
})

test('holding Tab shows the table and releasing hides it', async ({ page }) => {
  await startCompetition(page, TWO_RIVALS_BEFORE_PLAYER)
  await page.keyboard.down('Tab')
  const table = page.getByRole('region', {
    name: 'Round 1: the present table',
  })
  await expect(table).toBeVisible()
  await expect(table.locator('tbody tr')).toHaveCount(11)
  await page.keyboard.up('Tab')
  await expect(table).toBeHidden()
})

test('the table shows on Tab when waiting for the own jump', async ({
  page,
}) => {
  await startCompetition(page, TWO_RIVALS_BEFORE_PLAYER)
  await skipToOwnJump(page)
  await page.keyboard.down('Tab')
  await expect(
    page.getByRole('region', { name: 'Round 1: the present table' }),
  ).toBeVisible()
  await page.keyboard.up('Tab')
})

test('a click on the table does not reach the button behind it', async ({
  page,
}) => {
  await startCompetition(page, TWO_RIVALS_BEFORE_PLAYER)
  await skipToOwnJump(page)
  const freeJump = page.getByRole('button', { name: 'Free jump', exact: true })
  const button = await freeJump.boundingBox()
  await page.keyboard.down('Tab')
  const table = page.getByRole('region', { name: 'Round 1: the present table' })
  await expect(table).toBeVisible()

  await page.mouse.click((button?.x ?? 0) + 4, (button?.y ?? 0) + 10)

  await expect(table).toBeVisible()
  await page.keyboard.up('Tab')
})

test('the table on Tab counts the jump whose result is on the screen', async ({
  page,
}) => {
  await startCompetition(page, TWO_RIVALS_BEFORE_PLAYER)
  await skipJump(page)
  await expect(resultOf(page)).toBeVisible()

  await page.keyboard.down('Tab')

  await expect(
    page
      .getByRole('region', { name: 'Round 1: the present table' })
      .locator('tbody tr')
      .first()
      .getByRole('cell')
      .first(),
  ).toHaveText('1')
  await page.keyboard.up('Tab')
})

test('Tab held since the gate does not leave the game during the jump', async ({
  page,
}) => {
  await startCompetition(page, TWO_RIVALS_BEFORE_PLAYER)
  await skipToOwnJump(page)
  await page.keyboard.down('Tab')
  const table = page.getByRole('region', { name: 'Round 1: the present table' })
  await expect(table).toBeVisible()
  await page.locator('canvas').click({ position: BESIDE_THE_TABLE })
  await expect(page.getByRole('img', { name: 'Balance' })).toBeVisible({
    timeout: 30_000,
  })
  await expect(table).toBeHidden()

  const isIgnored = await page.evaluate(
    () =>
      !window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', cancelable: true }),
      ),
  )

  expect(isIgnored).toBe(true)
})

test('Tab moves between the buttons of the question about the end', async ({
  page,
}) => {
  await startCompetition(page, TWO_RIVALS_BEFORE_PLAYER)
  await skipToOwnJump(page)
  await page.getByRole('button', { name: 'End competition' }).click()
  const buttons = page.getByRole('dialog').getByRole('button')
  await expect(buttons.first()).toBeFocused()

  await page.keyboard.press('Tab')

  await expect(buttons.last()).toBeFocused()
})

test('the hint for the table leaves the marks of the judges free', async ({
  page,
}) => {
  await startCompetition(page, TWO_RIVALS_BEFORE_PLAYER)
  await skipJump(page)
  await expect(resultOf(page)).toBeVisible()

  const hint = await page.getByText('Hold for the table').boundingBox()
  const marks = await page
    .getByRole('list', { name: 'Judges’ marks' })
    .boundingBox()
  expect(hint && marks && hint.x + hint.width <= marks.x).toBe(true)
})
