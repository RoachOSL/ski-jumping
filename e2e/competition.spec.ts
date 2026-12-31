import type { Page } from '@playwright/test'
import { expect, fixEveryDraw, test } from './gameTest.ts'
import {
  chooseMode,
  jumpAndReadJudges,
  leaveTheBar,
  openCompetition,
  resultOf,
  skipToOwnJump,
  skipToRoundResults,
  startWindowOf,
} from './jumpSteps.ts'

const EVERYBODY = 11
const WHOLE_COMPETITION = 180_000
const PLAYER_JUMPS_LAST = 0.9

function tableOf(page: Page, name: string | RegExp) {
  return page.getByRole('region', { name })
}

function rowsOf(page: Page, name: string) {
  return tableOf(page, name).locator('tbody').getByRole('row')
}

async function startCompetition(page: Page) {
  await page.goto('/')
  await openCompetition(page)
}

async function finishRound(page: Page) {
  await skipToOwnJump(page)
  await leaveTheBar(page)
  await expect(resultOf(page)).toBeVisible({ timeout: 60_000 })
  await skipToRoundResults(page)
}

test('the results of everybody come after the jump of the player', async ({
  page,
}) => {
  await startCompetition(page)

  await finishRound(page)

  await expect(rowsOf(page, 'Results after round 1')).toHaveCount(EVERYBODY)
})

test('holding Enter does not skip the results', async ({ page }) => {
  await fixEveryDraw(page, PLAYER_JUMPS_LAST)
  await startCompetition(page)
  await skipToOwnJump(page)
  await leaveTheBar(page)
  await expect(resultOf(page)).toBeVisible({ timeout: 60_000 })

  await page.keyboard.down('Enter')
  await expect(tableOf(page, 'Results after round 1')).toBeVisible()
  await page.keyboard.down('Enter')

  await expect(page.getByText('Click to leave the bar')).toBeHidden()
  await expect(tableOf(page, 'Results after round 1')).toBeVisible()
})

test('a competition ends with the final results of two rounds', async ({
  page,
}) => {
  test.setTimeout(WHOLE_COMPETITION)
  await startCompetition(page)
  await finishRound(page)
  await expect(tableOf(page, 'Results after round 1')).toBeVisible()
  await page.keyboard.press('Enter')

  await finishRound(page)

  const ownRow = rowsOf(page, 'Final results').filter({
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
  await expect(tableOf(page, 'Results after round 1')).toBeVisible()
  await page.keyboard.press('Enter')
  await skipToOwnJump(page)

  expect(await jumpAndReadJudges(page)).toEqual(judges)
})

test('a new competition starts from the final results', async ({ page }) => {
  test.setTimeout(WHOLE_COMPETITION)
  await startCompetition(page)
  await finishRound(page)
  await expect(tableOf(page, 'Results after round 1')).toBeVisible()
  await page.keyboard.press('Enter')
  await finishRound(page)

  await page.getByRole('button', { name: 'New competition' }).click()
  await startWindowOf(page).getByRole('button', { name: 'Start' }).click()
  await skipToOwnJump(page)

  await expect(page.getByText('Click to leave the bar')).toBeVisible()
  await expect(
    page.getByRole('region', {
      name: /^(Round 1: the best so far|You open the competition)$/,
    }),
  ).toBeVisible()
})

test('a competition waits while the player trains', async ({ page }) => {
  await startCompetition(page)
  await finishRound(page)
  await expect(tableOf(page, 'Results after round 1')).toBeVisible()
  await page.keyboard.press('Enter')
  await skipToOwnJump(page)
  const leaders = page.getByRole('region', {
    name: /^(Round 2: the best so far|Results after round 1)$/,
  })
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
  const dialog = page.getByRole('dialog', { name: 'End this competition?' })
  await page.getByRole('button', { name: 'End competition' }).click()

  await dialog.getByRole('button', { name: 'Keep jumping' }).click()

  await expect(dialog).toBeHidden()
  await leaveTheBar(page)
})

test('an ended competition leads to a free jump and the next one is new', async ({
  page,
}) => {
  await startCompetition(page)
  await finishRound(page)
  await expect(tableOf(page, 'Results after round 1')).toBeVisible()
  await page.keyboard.press('Enter')
  await skipToOwnJump(page)

  await page.getByRole('button', { name: 'End competition' }).click()
  await page.getByRole('button', { name: 'End it' }).click()
  await expect(tableOf(page, 'Your best free jumps')).toBeVisible()
  await openCompetition(page)
  await skipToOwnJump(page)

  await expect(
    tableOf(page, /^(Round 1: the best so far|You open the competition)$/),
  ).toBeVisible()
})
