import type { Page } from '@playwright/test'
import { expect, fixEveryDraw, test } from './gameTest.ts'
import {
  jumpToResult,
  resultOf,
  resultsOf,
  rowsOf,
  startHintOf,
  startWindowOf,
  tableOnKeyOf,
  waitUntilReadyToJump,
} from './jumpSteps.ts'
import { startWalk, type Walk } from './walk.ts'

const WALK_TIMEOUT = 240_000
const NEXT = 'Next'
const SKIP_TO_PLAYER = 'Skip to a player’s jump'
const NEW_COMPETITION = 'New competition'

function secondJumperOf(page: Page) {
  return startWindowOf(page).getByRole('group', { name: 'Ski jumper 2' })
}

async function addAndRemovePeople(walk: Walk) {
  await walk.press('Competition')
  for (let count = 0; count < 3; count += 1) {
    await walk.press('Add a person')
  }
  await walk.checkScreen()
  await walk.press('Remove ski jumper 4')
  await walk.press('Remove ski jumper 3')
}

async function nameSecondJumper(page: Page, walk: Walk) {
  const second = secondJumperOf(page)
  await second.getByLabel('First name').fill('Ola')
  await second.getByLabel('Last name').fill('Lis')
  await second.getByLabel('Country').selectOption('AUT')
  await startWindowOf(page).getByRole('slider', { name: 'Rivals' }).fill('2')
  for (const round of ['1', '2', '3', '4', '2']) {
    await walk.press(round)
  }
  await walk.checkScreen()
  await walk.press('Start')
}

async function watchRivals(page: Page, walk: Walk) {
  await expect(
    page.getByRole('button', { name: '×2', exact: true }),
  ).toBeVisible()
  await walk.checkScreen()
  await walk.press('×2')
  await walk.press('×4')
  await walk.press('×1')
  await walk.press('Skip this jump')
  await expect(
    page.getByRole('button', { name: SKIP_TO_PLAYER, exact: true }),
  ).toBeVisible()
  await walk.press(SKIP_TO_PLAYER)
}

async function checkGateAndTable(page: Page, walk: Walk) {
  await walk.checkScreenInBothLanguages()
  await page.keyboard.down('Tab')
  try {
    await expect(tableOnKeyOf(page)).toBeVisible()
    await walk.checkScreen()
  } finally {
    await page.keyboard.up('Tab')
  }
}

async function jumpAndCheck(page: Page, walk: Walk) {
  await waitUntilReadyToJump(page)
  await jumpToResult(page)
  await walk.checkScreenInBothLanguages()
  await walk.press(NEXT)
}

async function jumpAndNext(page: Page, walk: Walk) {
  await waitUntilReadyToJump(page)
  await jumpToResult(page)
  await walk.press(NEXT)
}

async function checkRoundOneResults(page: Page, walk: Walk) {
  await expect(rowsOf(resultsOf(page))).toHaveCount(4)
  await walk.checkScreenInBothLanguages()
  await walk.press(NEXT)
}

async function roundTwoStepOf(page: Page) {
  const final = page.getByRole('button', {
    name: NEW_COMPETITION,
    exact: true,
  })
  const skipPlayer = page.getByRole('button', {
    name: SKIP_TO_PLAYER,
    exact: true,
  })
  const skipResults = page.getByRole('button', {
    name: 'Skip to the results',
    exact: true,
  })
  const hint = startHintOf(page)
  const next = resultOf(page).getByRole('button', { name: NEXT, exact: true })
  if (await final.isVisible()) return 'final'
  if (await skipPlayer.isVisible()) return 'skipPlayer'
  if (await skipResults.isVisible()) return 'skipResults'
  if (await hint.isVisible()) return 'jump'
  if (await next.isVisible()) return 'next'
  return ''
}

async function waitForRoundTwoStep(page: Page) {
  let step = ''
  await expect
    .poll(async () => {
      step = await roundTwoStepOf(page)
      return step
    })
    .not.toBe('')
  return step
}

async function playRoundTwoToFinalResults(page: Page, walk: Walk) {
  let step = await waitForRoundTwoStep(page)
  while (step !== 'final') {
    if (step === 'skipPlayer') {
      await walk.press(SKIP_TO_PLAYER)
    } else if (step === 'skipResults') {
      await walk.press('Skip to the results')
    } else if (step === 'jump') {
      await waitUntilReadyToJump(page)
      await jumpToResult(page)
    } else if (step === 'next') {
      await walk.press(NEXT)
    }
    step = await waitForRoundTwoStep(page)
  }
}

async function expectTwoJumpsOf(page: Page, name: string) {
  const row = rowsOf(resultsOf(page)).filter({ hasText: name })
  await expect(row.getByText(/^\d+\.\d m$/)).toHaveCount(2)
}

async function checkFinalResultsAndReturnToMenu(page: Page, walk: Walk) {
  await expect(rowsOf(resultsOf(page))).toHaveCount(4)
  await expectTwoJumpsOf(page, 'Kamil Wierch')
  await expectTwoJumpsOf(page, 'Ola Lis')
  await walk.checkScreenInBothLanguages()
  await walk.press(NEW_COMPETITION)
  await expect(secondJumperOf(page).getByLabel('First name')).toHaveValue('Ola')
  await walk.press('Remove ski jumper 1')
  await expect(startWindowOf(page).getByLabel('First name')).toHaveValue('Ola')
  await walk.press('Cancel')
  await walk.press('Back to the menu')
  await expect(startHintOf(page)).toBeVisible()
}

async function reloadAndCheckDialog(page: Page, walk: Walk) {
  await page.reload()
  await walk.press('Competition')
  await expect(secondJumperOf(page).getByLabel('First name')).toHaveValue('Ola')
}

test('a whole competition of two people leads back to the menu', async ({
  page,
}) => {
  test.setTimeout(WALK_TIMEOUT)
  await fixEveryDraw(page, 0.9)
  const walk = startWalk(page)
  await page.goto('/')
  await addAndRemovePeople(walk)
  await nameSecondJumper(page, walk)
  await watchRivals(page, walk)
  await checkGateAndTable(page, walk)
  await jumpAndCheck(page, walk)
  await jumpAndNext(page, walk)
  await checkRoundOneResults(page, walk)
  await playRoundTwoToFinalResults(page, walk)
  await checkFinalResultsAndReturnToMenu(page, walk)
  await reloadAndCheckDialog(page, walk)
  walk.finish([
    'Free jump',
    'Training',
    'Change ski jumper: Kamil Wierch',
    'End competition',
    'Remove ski jumper 2',
  ])
})
