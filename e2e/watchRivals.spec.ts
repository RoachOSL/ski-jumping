import type { Page } from '@playwright/test'
import { expect, fixEveryDraw, test } from './gameTest.ts'
import {
  chooseMode,
  jumpToResult,
  openCompetition,
  pauseOf,
  resultOf,
  rightEdgeOf,
  roundTableOf,
  rowsOf,
  skipToOwnJump,
  START_HINT,
  startCompetition,
  startHintOf,
  startWindowOf,
  tableOnKeyOf,
  waitUntilClicksCount,
  watchJumpToResult,
} from './jumpSteps.ts'

const ONE_RIVAL_BEFORE_PLAYER = 0.625
const TWO_RIVALS_BEFORE_PLAYER = 0.35
const LONGER_THAN_RESULT_VIEW_MILLISECONDS = 6000
const BESIDE_THE_TABLE = { x: 100, y: 400 }
const PROMISE_TURNS_BEFORE_NEXT_FRAME = 100
const ONE_ROW_IN_SIGHT = '.standings-scroll { max-height: 6rem !important }'
const SHORTEST_OWN_JUMP_MILLISECONDS = 6000
const WIDEST_GAP_BESIDE_RESULT = 12
const SHORTEST_WAIT_ON_THE_BAR_MILLISECONDS = 2000
const LONGEST_WAIT_ON_THE_BAR_MILLISECONDS = 3000
const CLOCK_START = new Date('2027-01-01T12:00:00')
const PAUSE_AFTER_MILLISECONDS = 60_000
const LONG_ENOUGH_TO_LEAVE_THE_BAR_MILLISECONDS = 1500

async function startCompetitionWithDraw(page: Page, draw: number) {
  await fixEveryDraw(page, draw)
  await startCompetition(page)
}

function nameOnTheBarOf(page: Page) {
  return page.getByRole('heading', { level: 2 }).last()
}

function speedOf(page: Page) {
  return page.getByText('km/h')
}

async function skipJump(page: Page) {
  await page.getByRole('button', { name: 'Skip this jump' }).click()
}

async function expectToStayOnTheBar(page: Page) {
  await expect(startHintOf(page)).toBeVisible({ timeout: 15_000 })
  await page.waitForTimeout(LONG_ENOUGH_TO_LEAVE_THE_BAR_MILLISECONDS)
  await expect(startHintOf(page)).toBeVisible()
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

function measureNextAgainstResult(button: Element) {
  const rows = [...(button.previousElementSibling?.children ?? [])]
    .slice(-2)
    .map((row) => row.getBoundingClientRect())
  const { top, bottom } = button.getBoundingClientRect()
  return {
    atTop: top - (rows[0]?.top ?? NaN),
    atBottom: bottom - (rows[1]?.bottom ?? NaN),
  }
}

async function readTableAtOwnTurn(page: Page) {
  await expect(startHintOf(page)).toBeVisible({ timeout: 60_000 })
  await page.keyboard.down('Tab')
  const text = await tableOnKeyOf(page).innerText()
  await page.keyboard.up('Tab')
  return text
}

test('a skipped jump has the same result as a watched one', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, ONE_RIVAL_BEFORE_PLAYER)
  await skipJump(page)
  const tableAfterSkipping = await readTableAtOwnTurn(page)

  await page.reload()
  await openCompetition(page)
  await watchJumpToResult(page)

  expect(await readTableAtOwnTurn(page)).toBe(tableAfterSkipping)
})

test('the balance gauge is hidden during the jump of a rival', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, ONE_RIVAL_BEFORE_PLAYER)

  await expect(speedOf(page)).toBeVisible({ timeout: 30_000 })

  await expect(page.getByRole('img', { name: 'Balance' })).toBeHidden()
})

test('a rival sits on the bar for two to three seconds', async ({ page }) => {
  const speed = speedOf(page)
  await page.clock.install({ time: CLOCK_START })
  await fixEveryDraw(page, ONE_RIVAL_BEFORE_PLAYER)
  await page.goto('/')
  await page.clock.pauseAt(CLOCK_START.getTime() + PAUSE_AFTER_MILLISECONDS)
  await openCompetition(page)

  await page.clock.runFor(SHORTEST_WAIT_ON_THE_BAR_MILLISECONDS)
  await expect(speed).toBeHidden()

  await page.clock.runFor(
    LONGEST_WAIT_ON_THE_BAR_MILLISECONDS -
      SHORTEST_WAIT_ON_THE_BAR_MILLISECONDS,
  )
  await expect(speed).toBeVisible()
})

test('the best five stay on the screen during the jump of a rival', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, ONE_RIVAL_BEFORE_PLAYER)
  const bestFive = roundTableOf(page)
  await expect(bestFive).toBeVisible()

  await expect(speedOf(page)).toBeVisible({ timeout: 30_000 })

  await expect(bestFive).toBeVisible()
})

test('"Next" is as high as the result beside it', async ({ page }) => {
  await startCompetitionWithDraw(page, ONE_RIVAL_BEFORE_PLAYER)
  await watchJumpToResult(page)
  const next = page.getByRole('button', { name: 'Next' })

  const difference = await next.evaluate(measureNextAgainstResult)

  expect(difference.atTop).toBeCloseTo(0, 1)
  expect(difference.atBottom).toBeCloseTo(0, 1)
})

test('the next rival jumps after the result of the previous one', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, TWO_RIVALS_BEFORE_PLAYER)
  const rival = nameOnTheBarOf(page)
  const firstRival = await rival.innerText()
  await watchJumpToResult(page)

  await page.keyboard.press('Enter')

  await expect(
    page.getByRole('button', { name: 'Skip this jump' }),
  ).toBeVisible()
  await expect(rival).not.toHaveText(firstRival)
})

test('"Skip this jump" leads straight to the next rival', async ({ page }) => {
  await startCompetitionWithDraw(page, TWO_RIVALS_BEFORE_PLAYER)
  const rival = nameOnTheBarOf(page)
  const firstRival = await rival.innerText()

  await skipJump(page)
  const isResultShown = await resultOf(page).isVisible()

  expect(isResultShown).toBe(false)
  await expect(rival).not.toHaveText(firstRival)
})

test('a double click on "Skip this jump" does not start the own jump', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, ONE_RIVAL_BEFORE_PLAYER)
  await waitUntilClicksCount(page)

  await page.getByRole('button', { name: 'Skip this jump' }).dblclick()

  await expectToStayOnTheBar(page)
})

test('a double click on "Skip to my jump" does not start the own jump', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, ONE_RIVAL_BEFORE_PLAYER)
  await waitUntilClicksCount(page)

  await page.getByRole('button', { name: 'Skip to my jump' }).dblclick()

  await expectToStayOnTheBar(page)
})

test('a double click on "Next" does not start the own jump', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, ONE_RIVAL_BEFORE_PLAYER)
  await watchJumpToResult(page)

  await page.getByRole('button', { name: 'Next' }).dblclick()

  await expectToStayOnTheBar(page)
})

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1900, height: 900 },
]) {
  test(`"Next" stands right beside the result at ${viewport.width} × ${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await startCompetitionWithDraw(page, ONE_RIVAL_BEFORE_PLAYER)
    await watchJumpToResult(page)
    const endOfBar = await page
      .getByRole('button', { name: 'Skip to my jump' })
      .boundingBox()
    const next = await page.getByRole('button', { name: 'Next' }).boundingBox()

    const gap = (next?.x ?? NaN) - rightEdgeOf(endOfBar)
    expect(gap).toBeGreaterThan(0)
    expect(gap).toBeLessThan(WIDEST_GAP_BESIDE_RESULT)
  })
}

test('"Next" does not lie where the next rival has the skipping buttons', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, ONE_RIVAL_BEFORE_PLAYER)
  const skipRivals = await page
    .getByRole('button', { name: 'Skip to my jump' })
    .boundingBox()
  await watchJumpToResult(page)

  const next = await page.getByRole('button', { name: 'Next' }).boundingBox()

  expect(next?.x).toBeGreaterThanOrEqual(rightEdgeOf(skipRivals))
})

test('the next rival starts without a key when the window has focus', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, TWO_RIVALS_BEFORE_PLAYER)
  const rival = nameOnTheBarOf(page)
  const firstRival = await rival.innerText()
  await watchJumpToResult(page)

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
  await startCompetitionWithDraw(page, ONE_RIVAL_BEFORE_PLAYER)
  await watchJumpToResult(page)

  await expect(startHintOf(page)).toBeVisible({
    timeout: 15_000,
  })
})

test('a late click on "Next" does not start the own jump', async ({ page }) => {
  await startCompetitionWithDraw(page, ONE_RIVAL_BEFORE_PLAYER)
  await watchJumpToResult(page)
  await clickAsSoonAsOwnTurnComes(page)

  await expectToStayOnTheBar(page)
})

test('the skipped rivals are in the table', async ({ page }) => {
  await startCompetitionWithDraw(page, TWO_RIVALS_BEFORE_PLAYER)

  await skipToOwnJump(page)

  await expect(rowsOf(roundTableOf(page))).toHaveCount(2)
})

test('the speed of watching does not change the own jump', async ({ page }) => {
  await startCompetitionWithDraw(page, ONE_RIVAL_BEFORE_PLAYER)
  await page.getByRole('button', { name: '×4' }).click()
  await skipToOwnJump(page)

  const start = Date.now()
  await jumpToResult(page)

  expect(Date.now() - start).toBeGreaterThan(SHORTEST_OWN_JUMP_MILLISECONDS)
})

test('a jump of a rival waits when the window loses focus right at its start', async ({
  page,
}) => {
  await fixEveryDraw(page, ONE_RIVAL_BEFORE_PLAYER)
  await page.goto('/')

  await chooseMode(page, 'Competition')
  await startAndLoseFocusBeforeFirstFrame(page)

  await expect(pauseOf(page)).toBeVisible()
})

test('the second rival sees how far they have to jump to lead', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, TWO_RIVALS_BEFORE_PLAYER)
  await watchJumpToResult(page)
  await page.keyboard.press('Enter')

  const jumperBar = page.getByRole('region').filter({ hasText: 'To lead' })
  await expect(jumperBar).toContainText(/To lead\s*\d+\.\d m/)
})

test('holding Tab shows the table and releasing hides it', async ({ page }) => {
  await startCompetitionWithDraw(page, TWO_RIVALS_BEFORE_PLAYER)
  await page.keyboard.down('Tab')
  const table = tableOnKeyOf(page)
  await expect(table).toBeVisible()
  await expect(table.locator('tbody tr')).toHaveCount(20)
  await page.keyboard.up('Tab')
  await expect(table).toBeHidden()
})

test('the table shows on Tab when waiting for the own jump', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, TWO_RIVALS_BEFORE_PLAYER)
  await skipToOwnJump(page)
  await page.keyboard.down('Tab')
  await expect(tableOnKeyOf(page)).toBeVisible()
  await page.keyboard.up('Tab')
})

test('a click on the table does not start the jump behind it', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, TWO_RIVALS_BEFORE_PLAYER)
  await skipToOwnJump(page)
  await page.keyboard.down('Tab')
  const table = tableOnKeyOf(page)
  await expect(table).toBeVisible()

  await table.click()

  await page.keyboard.up('Tab')
  await expect(startHintOf(page)).toBeVisible()
})

test('the table on Tab counts the jump whose result is on the screen', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, TWO_RIVALS_BEFORE_PLAYER)
  await watchJumpToResult(page)

  await page.keyboard.down('Tab')

  await expect(
    tableOnKeyOf(page).locator('tbody tr').first().getByRole('cell').first(),
  ).toHaveText('1')
  await page.keyboard.up('Tab')
})

test('Tab held since the gate does not leave the game during the jump', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, TWO_RIVALS_BEFORE_PLAYER)
  await skipToOwnJump(page)
  await page.keyboard.down('Tab')
  const table = tableOnKeyOf(page)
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
  await startCompetitionWithDraw(page, TWO_RIVALS_BEFORE_PLAYER)
  await skipToOwnJump(page)
  await page.getByRole('button', { name: 'End competition' }).click()
  const buttons = page.getByRole('dialog').getByRole('button')
  await expect(buttons.last()).toBeFocused()

  await page.keyboard.press('Shift+Tab')
  await expect(buttons.first()).toBeFocused()

  await page.keyboard.press('Tab')
  await expect(buttons.last()).toBeFocused()
})

test('the hint for the table leaves the marks of the judges free', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, TWO_RIVALS_BEFORE_PLAYER)
  await watchJumpToResult(page)

  const hint = await page.getByText('Hold for the table').boundingBox()
  const marks = await page
    .getByRole('list', { name: 'Judges’ marks' })
    .boundingBox()
  expect(hint && marks && hint.x + hint.width <= marks.x).toBe(true)
})

test('the own row stays in sight when a rival overtakes it', async ({
  page,
}) => {
  await startCompetitionWithDraw(page, TWO_RIVALS_BEFORE_PLAYER)
  await page.addStyleTag({ content: ONE_ROW_IN_SIGHT })
  await skipToOwnJump(page)
  await jumpToResult(page)
  await page.keyboard.press('Enter')
  const skip = page.getByRole('button', { name: 'Skip this jump' })
  await expect(skip).toBeVisible()
  await page.keyboard.down('Tab')
  const ownRow = tableOnKeyOf(page).locator('tr[aria-current="true"]')
  const ownPlace = ownRow.getByRole('cell').first()
  await expect(ownPlace).toHaveText('3')
  await expect(ownRow).toBeInViewport({ ratio: 1 })

  await skip.dispatchEvent('click')

  await expect(ownPlace).toHaveText('4')
  await expect(ownRow).toBeInViewport({ ratio: 1 })
})
