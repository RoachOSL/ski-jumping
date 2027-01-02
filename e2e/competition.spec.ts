import type { Page } from '@playwright/test'
import { expect, fixEveryDraw, test } from './gameTest.ts'
import {
  chooseMode,
  finishRound,
  jumpAndReadJudges,
  jumpToResult,
  leaveTheBar,
  openCompetition,
  openStartWindow,
  resultsOf,
  roundTableOf,
  rowsOf,
  skipToOwnJump,
  skipToRoundResults,
  startCompetition,
  startHintOf,
  startWindowOf,
} from './jumpSteps.ts'

const EVERYBODY = 20
const LARGEST_COMPETITION = 50
const WHOLE_COMPETITION = 180_000
const SAME_DRAW_EVERY_TIME = 0.5
const PLAYER_JUMPS_LAST = 0.415

async function goToSecondRound(page: Page) {
  await finishRound(page)
  await expect(resultsOf(page)).toBeVisible()
  await page.keyboard.press('Enter')
}

test('the results of everybody come after the jump of the player', async ({
  page,
}) => {
  await startCompetition(page)

  await finishRound(page)

  await expect(rowsOf(resultsOf(page))).toHaveCount(EVERYBODY)
})

test('holding Enter does not skip the results', async ({ page }) => {
  await fixEveryDraw(page, PLAYER_JUMPS_LAST)
  await startCompetition(page)
  await skipToOwnJump(page)
  await jumpToResult(page)

  await page.keyboard.down('Enter')
  await expect(resultsOf(page)).toBeVisible()
  await page.keyboard.down('Enter')

  await expect(startHintOf(page)).toBeHidden()
  await expect(resultsOf(page)).toBeVisible()
})

test('a competition ends with the final results of two rounds', async ({
  page,
}) => {
  test.setTimeout(WHOLE_COMPETITION)
  await startCompetition(page)
  await goToSecondRound(page)

  await finishRound(page)

  const ownRow = rowsOf(resultsOf(page)).filter({
    hasText: 'Kamil Wierch',
  })
  await expect(ownRow.getByText(/^\d+\.\d m$/)).toHaveCount(2)
})

test('the same judges mark both rounds', async ({ page }) => {
  test.setTimeout(WHOLE_COMPETITION)
  await startCompetition(page)
  await skipToOwnJump(page)
  const judges = await jumpAndReadJudges(page)
  await skipToRoundResults(page)
  await expect(resultsOf(page)).toBeVisible()
  await page.keyboard.press('Enter')
  await skipToOwnJump(page)

  expect(await jumpAndReadJudges(page)).toEqual(judges)
})

test('a new competition starts from the final results', async ({ page }) => {
  test.setTimeout(WHOLE_COMPETITION)
  await startCompetition(page)
  await goToSecondRound(page)
  await finishRound(page)

  await page.getByRole('button', { name: 'New competition' }).click()
  await startWindowOf(page).getByRole('button', { name: 'Start' }).click()
  await skipToOwnJump(page)

  await expect(startHintOf(page)).toBeVisible()
  await expect(roundTableOf(page)).toBeVisible()
})

test('a competition waits while the player trains', async ({ page }) => {
  await startCompetition(page)
  await goToSecondRound(page)
  await skipToOwnJump(page)
  const leaders = page.getByRole('region', { name: /^Round [12]$/ })
  const shownLeaders = await leaders.innerText()

  await chooseMode(page, 'Training')
  await expect(leaders).toBeHidden()
  await chooseMode(page, 'Competition')

  expect(await leaders.innerText()).toBe(shownLeaders)
})

test('a competition goes on when the player does not confirm its end', async ({
  page,
}) => {
  await startCompetition(page)
  await skipToOwnJump(page)
  const dialog = page.getByRole('dialog', { name: 'End competition?' })
  await page.getByRole('button', { name: 'End competition' }).click()

  await dialog.getByRole('button', { name: 'Keep jumping' }).click()

  await expect(dialog).toBeHidden()
  await leaveTheBar(page)
})

test('the button that opened the question has the focus after the answer', async ({
  page,
}) => {
  await startCompetition(page)
  await skipToOwnJump(page)
  const opener = page.getByRole('button', { name: 'End competition' })
  await opener.press('Enter')

  await page.getByRole('button', { name: 'Keep jumping' }).press('Enter')

  await expect(opener).toBeFocused()
})

test('an ended competition leads to a free jump and the next one is new', async ({
  page,
}) => {
  await startCompetition(page)
  await goToSecondRound(page)
  await skipToOwnJump(page)

  await page.getByRole('button', { name: 'End competition' }).click()
  await page.getByRole('button', { name: 'End it' }).click()
  await expect(page.getByRole('region', { name: 'Leaderboard' })).toBeVisible()
  await openCompetition(page)
  await skipToOwnJump(page)

  await expect(roundTableOf(page)).toBeVisible()
})

test('a player outside the best thirty of fifty does not jump in the second round', async ({
  page,
}) => {
  test.setTimeout(WHOLE_COMPETITION)
  await fixEveryDraw(page, SAME_DRAW_EVERY_TIME)
  await openStartWindow(page)
  const startWindow = startWindowOf(page)
  await startWindow.getByLabel('Rivals').press('End')
  await startWindow.getByRole('button', { name: 'Start' }).click()

  await finishRound(page)
  await expect(rowsOf(resultsOf(page))).toHaveCount(LARGEST_COMPETITION)
  await skipToRoundResults(page)

  const ownRow = rowsOf(resultsOf(page)).filter({ hasText: 'Kamil Wierch' })
  await expect(rowsOf(resultsOf(page))).toHaveCount(LARGEST_COMPETITION)
  await expect(ownRow.getByText(/^\d+\.\d m$/)).toHaveCount(1)
  await expect(
    page.getByRole('button', { name: 'New competition' }),
  ).toBeVisible()
})
