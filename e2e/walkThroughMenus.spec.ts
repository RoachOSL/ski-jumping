import type { Page } from '@playwright/test'
import { expect, test } from './gameTest.ts'
import {
  jumpToResult,
  leaveTheBar,
  pauseTheJump,
  resultOf,
  skipToOwnJump,
  startHintOf,
  startWindowOf,
  waitUntilReadyToJump,
} from './jumpSteps.ts'
import { startWalk, type Walk } from './walk.ts'

const WALK_TIMEOUT = 240_000
const START = 'Start'
const COMPETITION = 'Competition'
const END_COMPETITION = 'End competition'
const KEEP_JUMPING = 'Keep jumping'
const FREE_JUMP = 'Free jump'
const SHOW_FLIGHT_POSITION = 'Show the flight position'
const CLICK_MARK_ON_INRUN = 'Click mark on the inrun'

async function openFirstVisit(page: Page, walk: Walk) {
  await page.goto('/')
  await expect(
    page.getByRole('dialog', { name: 'Your ski jumper' }),
  ).toBeVisible()
  await walk.checkScreen()
  await walk.press(START)
}

async function openOwnJumper(walk: Walk) {
  await walk.checkScreenInBothLanguages()
  await walk.press('Change ski jumper: Kamil Wierch')
  await walk.checkScreen()
  await walk.press(START)
}

async function tryModesAndPause(page: Page, walk: Walk) {
  await walk.press('Training')
  await walk.press(FREE_JUMP)
  await walk.press(COMPETITION)
  await expect(startWindowOf(page)).toBeVisible()
  await walk.press('Cancel')
  await waitUntilReadyToJump(page)
  await pauseTheJump(page)
  await walk.checkScreen()
  await walk.press('Start again')
  await waitUntilReadyToJump(page)
  await pauseTheJump(page)
  await walk.press('Back to the menu')
  await waitUntilReadyToJump(page)
  await pauseTheJump(page)
  await walk.press(KEEP_JUMPING)
  await expect(resultOf(page)).toBeVisible({ timeout: 60_000 })
}

async function finishFirstVisit(page: Page, walk: Walk) {
  await walk.checkScreenInBothLanguages()
  await walk.press('Next')
  await expect(startHintOf(page)).toBeVisible()
  const leaderboard = page.getByRole('region', { name: 'Leaderboard' })
  const entries = leaderboard
    .getByRole('row')
    .or(leaderboard.getByRole('listitem'))
  await expect(entries.filter({ hasText: ' m' })).toHaveCount(1)
  await page.reload()
  await expect(startHintOf(page)).toBeVisible()
  await expect(
    page.getByRole('dialog', { name: 'Your ski jumper' }),
  ).toBeHidden()
}

async function chooseEveryWind(page: Page, walk: Walk) {
  const wind = page.getByRole('combobox', { name: 'Wind', exact: true })
  await expect(wind).toBeVisible()
  const windValues = await wind
    .locator('option')
    .evaluateAll((options) =>
      options.map(
        (option) => option.getAttribute('value') ?? option.textContent ?? '',
      ),
    )
  for (const windValue of windValues) {
    await wind.selectOption(windValue)
    await walk.checkScreen()
  }
}

async function setTrainingOptions(page: Page, walk: Walk) {
  await walk.checkScreenInBothLanguages()
  const flight = page.getByRole('switch', {
    name: SHOW_FLIGHT_POSITION,
    exact: true,
  })
  const mark = page.getByRole('switch', {
    name: CLICK_MARK_ON_INRUN,
    exact: true,
  })
  await walk.press(SHOW_FLIGHT_POSITION)
  await walk.press(CLICK_MARK_ON_INRUN)
  await expect(flight).toHaveAttribute('aria-checked', 'true')
  await expect(mark).toHaveAttribute('aria-checked', 'true')
  await walk.press(SHOW_FLIGHT_POSITION)
  await walk.press(CLICK_MARK_ON_INRUN)
  await expect(flight).toHaveAttribute('aria-checked', 'false')
  await expect(mark).toHaveAttribute('aria-checked', 'false')
  await walk.press(SHOW_FLIGHT_POSITION)
  await walk.press(CLICK_MARK_ON_INRUN)
  await expect(flight).toHaveAttribute('aria-checked', 'true')
  await expect(mark).toHaveAttribute('aria-checked', 'true')
}

async function restartWithKey(page: Page) {
  await waitUntilReadyToJump(page)
  await leaveTheBar(page)
  await page.keyboard.press('R')
  await expect(startHintOf(page)).toBeVisible()
}

async function jumpAgainFromTraining(page: Page, walk: Walk) {
  await waitUntilReadyToJump(page)
  await jumpToResult(page)
  await walk.checkScreenInBothLanguages()
  await walk.press('Jump again')
  await expect(startHintOf(page)).toBeVisible()
}

async function expectFreeJumpOn(page: Page) {
  await expect(startHintOf(page)).toBeVisible()
  await expect(
    page.getByRole('button', { name: FREE_JUMP, exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
}

async function cancelEndingFromGate(page: Page, walk: Walk) {
  const dialog = page.getByRole('dialog', { name: 'End competition?' })
  await walk.press(END_COMPETITION)
  await expect(dialog).toBeVisible()
  await walk.checkScreen()
  await walk.press(KEEP_JUMPING)
  await expect(dialog).toBeHidden()
}

async function endFromGate(page: Page, walk: Walk) {
  await walk.press(END_COMPETITION)
  await walk.press('End it')
  await expectFreeJumpOn(page)
}

async function endFromPause(page: Page, walk: Walk) {
  await walk.press(COMPETITION)
  await walk.press(START)
  await skipToOwnJump(page)
  await waitUntilReadyToJump(page)
  await pauseTheJump(page)
  await walk.checkScreen()
  await walk.press(END_COMPETITION)
  await walk.checkScreen()
  await walk.press('End it')
  await expectFreeJumpOn(page)
}

test.describe('a first visit', () => {
  test.use({ hasChosenJumper: false })

  test('a first visit leads through the menu, the pause and a free jump', async ({
    page,
  }) => {
    test.setTimeout(WALK_TIMEOUT)
    const walk = startWalk(page)

    await openFirstVisit(page, walk)
    await openOwnJumper(walk)
    await tryModesAndPause(page, walk)
    await finishFirstVisit(page, walk)

    walk.expectEveryButtonPressed()
  })
})

test('training leads through every wind, every help and back', async ({
  page,
}) => {
  test.setTimeout(WALK_TIMEOUT)
  const walk = startWalk(page)

  await page.goto('/')
  await walk.press('Training')
  await chooseEveryWind(page, walk)
  await setTrainingOptions(page, walk)
  await restartWithKey(page)
  await jumpAgainFromTraining(page, walk)
  await walk.press(FREE_JUMP)
  await expect(startHintOf(page)).toBeVisible()

  walk.expectEveryButtonPressed([
    COMPETITION,
    'Change ski jumper: Kamil Wierch',
  ])
})

test('a competition can be ended early from the gate and from the pause', async ({
  page,
}) => {
  test.setTimeout(WALK_TIMEOUT)
  const walk = startWalk(page)

  await page.goto('/')
  await walk.press(COMPETITION)
  await walk.press(START)
  await skipToOwnJump(page)
  await cancelEndingFromGate(page, walk)
  await endFromGate(page, walk)
  await endFromPause(page, walk)

  walk.expectEveryButtonPressed([KEEP_JUMPING])
})
