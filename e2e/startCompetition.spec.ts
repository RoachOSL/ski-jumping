import type { Page } from '@playwright/test'
import { expect, fixEveryDraw, test } from './gameTest.ts'
import {
  chooseMode,
  leaveTheBar,
  resultOf,
  skipToOwnJump,
  skipToRoundResults,
  startWindowOf,
} from './jumpSteps.ts'

const PROMISE_TURNS_BEFORE_NEXT_TASK = 100

const RIVALS_BEFORE_PEOPLE = 0.35
const BESIDE_THE_BUTTON = { x: 400, y: 200 }

async function openStartWindow(page: Page) {
  await page.goto('/')
  await chooseMode(page, 'Competition')
}

function makeWindowSmallForMoment(page: Page) {
  return page.evaluate(async (promiseTurns) => {
    const screen = window.matchMedia('')
    const changeTo = async (matches: boolean) => {
      Object.assign(screen, { matches })
      screen.dispatchEvent(new Event('change'))
      for (let turn = 0; turn < promiseTurns; turn += 1) {
        await Promise.resolve()
      }
      return document.querySelector('dialog[open]') === null
    }
    const isHidden = await changeTo(false)
    await changeTo(true)
    await new Promise((resolve) => setTimeout(resolve))
    return isHidden
  }, PROMISE_TURNS_BEFORE_NEXT_TASK)
}

async function startDuel(page: Page) {
  const window = startWindowOf(page)
  await openStartWindow(page)
  await window.getByLabel('First name').fill('Anna')
  await window.getByLabel('Last name').fill('Nowak')
  await window.getByLabel('Country').selectOption('Norway')
  await window.getByLabel('Number of rivals').selectOption('1')
  await window.getByLabel('Number of rounds').selectOption('1')
  await window.getByLabel('Last name').press('Enter')
}

async function finishDuel(page: Page) {
  await startDuel(page)
  await skipToOwnJump(page)
  await leaveTheBar(page)
  await expect(resultOf(page)).toBeVisible({ timeout: 60_000 })
  await skipToRoundResults(page)
}

async function startTwoPeople(page: Page, rivalCount = '1') {
  const window = startWindowOf(page)
  await openStartWindow(page)
  await window.getByRole('button', { name: 'Add a person' }).click()
  const second = window.getByRole('group', { name: 'Jumper 2' })
  await second.getByLabel('First name').fill('Ola')
  await second.getByLabel('Last name').fill('Lis')
  await second.getByLabel('Country').selectOption('Austria')
  await window.getByLabel('Number of rivals').selectOption(rivalCount)
  await window.getByLabel('Number of rounds').selectOption('1')
  await window.getByRole('button', { name: 'Start' }).click()
}

test('a competition of one round against one rival has the chosen jumper', async ({
  page,
}) => {
  await finishDuel(page)

  const rows = page
    .getByRole('region', { name: 'Final results' })
    .locator('tbody')
    .getByRole('row')
  await expect(rows).toHaveCount(2)
  await expect(rows.filter({ hasText: 'Anna Nowak' })).toContainText('NOR')
})

test('Enter on the final results opens the window without starting', async ({
  page,
}) => {
  await finishDuel(page)
  await page.mouse.click(BESIDE_THE_BUTTON.x, BESIDE_THE_BUTTON.y)

  await page.keyboard.down('Enter')
  await page.keyboard.down('Enter')

  await expect(startWindowOf(page)).toBeVisible()
  await expect(startWindowOf(page).getByLabel('First name')).toHaveValue('Anna')
})

test('a small window hides the start window and keeps what was typed', async ({
  page,
}) => {
  const window = startWindowOf(page)
  await openStartWindow(page)
  await window.getByLabel('First name').fill('Anna')

  await page.setViewportSize({ width: 1000, height: 700 })
  await expect(window).toBeHidden()
  await page.setViewportSize({ width: 1280, height: 720 })

  await expect(window.getByLabel('First name')).toHaveValue('Anna')
})

test('a window that is small only for a moment keeps the typed choices', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const screen = Object.assign(new EventTarget(), { matches: true })
    window.matchMedia = () => screen as unknown as MediaQueryList
  })
  const startWindow = startWindowOf(page)
  await openStartWindow(page)
  await startWindow.getByLabel('First name').fill('Ewa')

  const wasHidden = await makeWindowSmallForMoment(page)

  expect(wasHidden).toBe(true)
  await expect(startWindow.getByLabel('First name')).toHaveValue('Ewa')
})

test('the question about the end closes when the window is too small', async ({
  page,
}) => {
  await startTwoPeople(page, '0')
  await page.getByRole('button', { name: 'End competition' }).click()
  const question = page.getByRole('dialog', { name: 'End this competition?' })
  await expect(question).toBeVisible()

  await page.setViewportSize({ width: 1000, height: 700 })

  await expect(page.getByText('The game needs a larger window')).toBeVisible()
  await expect(question).toBeHidden()
})

test('the final results lead back to the menu', async ({ page }) => {
  await finishDuel(page)

  await page.getByRole('button', { name: 'Back to the menu' }).click()

  await expect(page.getByRole('region', { name: 'Leaderboard' })).toBeVisible()
})

test('the choices are remembered after a reload', async ({ page }) => {
  await startDuel(page)
  await expect(startWindowOf(page)).toBeHidden()

  await openStartWindow(page)

  const window = startWindowOf(page)
  await expect(window.getByLabel('Last name')).toHaveValue('Nowak')
  await expect(window.getByLabel('Country')).toHaveValue('NOR')
  await expect(window.getByLabel('Number of rivals')).toHaveValue('1')
})

test('closing the window stays in the free jump', async ({ page }) => {
  await openStartWindow(page)

  await page.keyboard.press('Escape')

  await expect(startWindowOf(page)).toBeHidden()
  await expect(page.getByRole('region', { name: 'Leaderboard' })).toBeVisible()
})

test('a blank name does not start the competition', async ({ page }) => {
  const window = startWindowOf(page)
  await openStartWindow(page)
  const firstName = window.getByLabel('First name')
  await firstName.fill('   ')

  await window.getByRole('button', { name: 'Start' }).click()

  await expect(window).toBeVisible()
  await expect(window.getByRole('alert')).toHaveText('Enter a name')
  await expect(firstName).toBeFocused()
})

test('the message about a missing name disappears after typing a name', async ({
  page,
}) => {
  const window = startWindowOf(page)
  await openStartWindow(page)
  const firstName = window.getByLabel('First name')
  await firstName.fill('   ')
  await window.getByRole('button', { name: 'Start' }).click()
  await expect(window.getByRole('alert')).toHaveText('Enter a name')

  await firstName.fill('Anna')

  await expect(window.getByRole('alert')).toHaveCount(0)
})

test('two people take part in one competition', async ({ page }) => {
  await startTwoPeople(page)

  await expect(page.getByText('Hold for the table')).toBeVisible()
  await page.keyboard.down('Tab')
  const table = page.getByRole('region', { name: /present table/i })
  await expect(table).toBeVisible()
  const rows = table.locator('tbody').getByRole('row')
  await expect(rows).toHaveCount(3)
  await expect(rows.filter({ hasText: 'Ola Lis' })).toHaveCount(1)
  await page.keyboard.up('Tab')
})

test('the gate says whose turn it is', async ({ page }) => {
  await fixEveryDraw(page, 0.35)
  await startTwoPeople(page, '0')
  const kamil = page.getByRole('region', { name: 'Kamil Wierch' })
  const ola = page.getByRole('region', { name: 'Ola Lis' })
  await expect(kamil).toBeVisible()

  await leaveTheBar(page)
  await expect(resultOf(page)).toBeVisible({ timeout: 60_000 })
  await page.keyboard.press('Enter')

  await expect(ola).toBeVisible()
  await expect(kamil).toBeHidden()
})

test('the table marks only the person whose result is on the screen', async ({
  page,
}) => {
  await fixEveryDraw(page, 0.35)
  await startTwoPeople(page, '0')
  await expect(page.getByRole('region', { name: 'Kamil Wierch' })).toBeVisible()
  await leaveTheBar(page)
  await expect(resultOf(page)).toBeVisible({ timeout: 60_000 })

  await page.keyboard.down('Tab')

  const marked = page
    .getByRole('region', { name: /present table/i })
    .locator('tbody tr[aria-current="true"]')
  await expect(marked).toHaveCount(1)
  await expect(marked).toContainText('Kamil Wierch')
  await page.keyboard.up('Tab')
})

test('at most four people can be added', async ({ page }) => {
  const window = startWindowOf(page)
  await openStartWindow(page)
  const add = window.getByRole('button', { name: 'Add a person' })
  await add.click()
  await add.click()
  await add.click()

  await expect(window.getByRole('group')).toHaveCount(4)
  await expect(add).toBeHidden()
})

test('a new person starts in the field of the first name', async ({ page }) => {
  const window = startWindowOf(page)
  await openStartWindow(page)

  await window.getByRole('button', { name: 'Add a person' }).click()

  await expect(
    window.getByRole('group', { name: 'Jumper 2' }).getByLabel('First name'),
  ).toBeFocused()
})

test('removing a person keeps the others', async ({ page }) => {
  const window = startWindowOf(page)
  await openStartWindow(page)
  const add = window.getByRole('button', { name: 'Add a person' })
  await add.click()
  await add.click()
  await window
    .getByRole('group', { name: 'Jumper 2' })
    .getByLabel('First name')
    .fill('Ola')
  await window
    .getByRole('group', { name: 'Jumper 3' })
    .getByLabel('First name')
    .fill('Ewa')

  await window.getByRole('button', { name: 'Remove jumper 2' }).click()

  await expect(window.getByRole('group')).toHaveCount(2)
  await expect(
    window.getByRole('group', { name: 'Jumper 2' }).getByLabel('First name'),
  ).toHaveValue('Ewa')
})

test('after removing a person the focus goes to the button for adding', async ({
  page,
}) => {
  const window = startWindowOf(page)
  await openStartWindow(page)
  const add = window.getByRole('button', { name: 'Add a person' })
  await add.click()

  await window.getByRole('button', { name: 'Remove jumper 2' }).click()

  await expect(add).toBeFocused()
})

test('a double click on the cross removes only one person', async ({
  page,
}) => {
  const window = startWindowOf(page)
  await openStartWindow(page)
  const add = window.getByRole('button', { name: 'Add a person' })
  await add.click()
  await add.click()
  await add.click()

  await window.getByRole('button', { name: 'Remove jumper 2' }).dblclick()

  await expect(window.getByRole('group')).toHaveCount(3)
})

test('the buttons fit into the panel of the watched jump', async ({ page }) => {
  await fixEveryDraw(page, RIVALS_BEFORE_PEOPLE)
  await startTwoPeople(page, '10')
  const skip = page.getByRole('button', { name: 'Skip this jump' })
  const panel = page.locator('section').filter({ has: skip })

  const skipBox = await skip.boundingBox()
  const panelBox = await panel.boundingBox()

  expect((skipBox?.x ?? Infinity) + (skipBox?.width ?? 0)).toBeLessThanOrEqual(
    (panelBox?.x ?? 0) + (panelBox?.width ?? 0),
  )
})

test('the people are remembered after a reload', async ({ page }) => {
  await startTwoPeople(page)
  await expect(startWindowOf(page)).toBeHidden()

  await openStartWindow(page)

  await expect(
    startWindowOf(page)
      .getByRole('group', { name: 'Jumper 2' })
      .getByLabel('First name'),
  ).toHaveValue('Ola')
})

test('a person without a name does not start the competition', async ({
  page,
}) => {
  const window = startWindowOf(page)
  await openStartWindow(page)
  await window.getByRole('button', { name: 'Add a person' }).click()

  await window.getByRole('button', { name: 'Start' }).click()

  await expect(window).toBeVisible()
  await expect(
    window.getByRole('group', { name: 'Jumper 2' }).getByRole('alert'),
  ).toHaveText('Enter a name')
  await expect(
    window.getByRole('group', { name: 'Jumper 1' }).getByRole('alert'),
  ).toHaveCount(0)
})
