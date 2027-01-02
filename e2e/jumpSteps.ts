import type { Locator, Page } from '@playwright/test'
import { expect } from './gameTest.ts'

export const START_HINT = 'Click to leave the bar'
export const PEOPLE_BEFORE_RIVALS = 0.3525
export const RIVALS_BEFORE_PEOPLE = 0.9
export const ONE_RIVAL_BEFORE_PLAYER = 0.715
export const BESIDE_THE_BUTTON = { x: 400, y: 200 }

export async function chooseMode(
  page: Page,
  name: 'Free jump' | 'Competition' | 'Training',
) {
  await page.getByRole('button', { name, exact: true }).click()
}

export function pauseOf(page: Page) {
  return page.getByRole('dialog', { name: 'Paused' })
}

export function resumeButtonOf(page: Page) {
  return pauseOf(page).getByRole('button', { name: 'Keep jumping' })
}

export function startWindowOf(page: Page) {
  return page.getByRole('dialog', { name: 'New competition' })
}

export async function openStartWindow(page: Page) {
  await page.goto('/')
  await chooseMode(page, 'Competition')
}

export async function openCompetition(page: Page) {
  await chooseMode(page, 'Competition')
  await startWindowOf(page).getByRole('button', { name: 'Start' }).click()
}

export async function startCompetition(page: Page) {
  await page.goto('/')
  await openCompetition(page)
}

export async function openTraining(page: Page) {
  await page.goto('/')
  await chooseMode(page, 'Training')
}

export function startHintOf(page: Page) {
  return page.getByText(START_HINT)
}

export function takeOffHintOf(page: Page) {
  return page.getByText('Click on the red line')
}

export function roundTableOf(page: Page) {
  return page.getByRole('region', { name: 'Round 1', exact: true })
}

export function tableOnKeyOf(page: Page) {
  return roundTableOf(page).filter({
    has: page.getByRole('columnheader', { name: 'Jump 1' }),
  })
}

export function resultsOf(page: Page) {
  return page
    .getByRole('region', { name: /^(Round \d|Results)$/ })
    .filter({ has: page.getByRole('columnheader', { name: 'Jump 1' }) })
}

export function rowsOf(table: Locator) {
  return table.locator('tbody').getByRole('row')
}

export async function waitUntilClicksCount(page: Page) {
  await expect.poll(() => page.evaluate(doesPressReachPage)).toBe(true)
}

function doesPressReachPage() {
  let isReached = false
  const markReached = () => {
    isReached = true
  }
  document.body.addEventListener('pointerdown', markReached)
  document.body.dispatchEvent(new PointerEvent('pointerdown'))
  document.body.removeEventListener('pointerdown', markReached)
  return isReached
}

export async function waitUntilReadyToJump(page: Page) {
  await expect(startHintOf(page)).toBeVisible()
  await waitUntilClicksCount(page)
}

export async function skipToOwnJump(page: Page) {
  const skip = page.getByRole('button', { name: 'Skip to my jump' })
  const hint = startHintOf(page)
  await expect(skip.or(hint)).toBeVisible()
  if (await skip.isVisible()) {
    await skip.click()
  }
  await waitUntilReadyToJump(page)
}

export async function skipToRoundResults(page: Page) {
  const skip = page.getByRole('button', { name: 'Skip to the results' })
  const results = resultsOf(page)
  await page.keyboard.press('Enter')
  await expect(skip.or(results)).toBeVisible()
  if (await skip.isVisible()) {
    await skip.click()
  }
  await expect(results).toBeVisible()
}

export async function leaveTheBar(page: Page) {
  await page.locator('canvas').click()
  await expect(page.getByRole('img', { name: 'Balance' })).toBeVisible({
    timeout: 30_000,
  })
}

export async function pauseTheJump(page: Page) {
  await leaveTheBar(page)
  await page.waitForFunction(() => document.pointerLockElement !== null)
  await page.evaluate(() => document.exitPointerLock())
  await expect(pauseOf(page)).toBeVisible()
}

export function resultOf(page: Page) {
  return page.getByRole('region', { name: 'Result' })
}

export async function watchJumpToResult(page: Page) {
  await page.getByRole('button', { name: '×4' }).click()
  await expect(resultOf(page)).toBeVisible({ timeout: 60_000 })
}

export async function jumpToResult(page: Page) {
  await leaveTheBar(page)
  await expect(resultOf(page)).toBeVisible({ timeout: 60_000 })
}

export async function clickUntilResult(page: Page) {
  await expect(async () => {
    await page.mouse.down()
    await page.mouse.up()
    await expect(resultOf(page)).toBeVisible({ timeout: 100 })
  }).toPass({ intervals: [100], timeout: 60_000 })
}

export async function finishRound(page: Page) {
  await skipToOwnJump(page)
  await jumpToResult(page)
  await skipToRoundResults(page)
}

export async function jumpAndReadJudges(page: Page) {
  const flags = resultOf(page)
    .getByRole('list', { name: 'Judges’ marks' })
    .getByRole('img')
  await leaveTheBar(page)
  await expect(flags).toHaveCount(5, { timeout: 60_000 })
  return flags.evaluateAll((images) =>
    images.map((image) => image.getAttribute('aria-label')),
  )
}

export function rightEdgeOf(box: { x: number; width: number } | null): number {
  return box ? box.x + box.width : Number.NaN
}
