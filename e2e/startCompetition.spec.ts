import type { Locator, Page } from '@playwright/test'
import { expect, fixEveryDraw, test } from './gameTest.ts'
import {
  BESIDE_THE_BUTTON,
  openStartWindow,
  PEOPLE_BEFORE_RIVALS,
  finishRound,
  jumpToResult,
  resultsOf,
  rowsOf,
  skipToOwnJump,
  startWindowOf,
  tableOnKeyOf,
} from './jumpSteps.ts'

const PROMISE_TURNS_BEFORE_NEXT_TASK = 100

const RIVALS_BEFORE_PEOPLE = 0.9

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

async function chooseCounts(window: Locator, rivalCount: string) {
  await window.getByLabel('Rivals').fill(rivalCount)
  await window
    .getByRole('group', { name: 'Rounds' })
    .getByRole('button', { name: '1' })
    .click()
}

async function startDuel(page: Page) {
  const window = startWindowOf(page)
  await openStartWindow(page)
  await chooseCounts(window, '1')
  await window.getByLabel('Rivals').press('Enter')
}

async function finishDuel(page: Page) {
  await startDuel(page)
  await finishRound(page)
}

function peopleOf(window: Locator) {
  return window.getByRole('group', { name: /^Ski jumper/ })
}

function addPersonButtonOf(page: Page) {
  return startWindowOf(page).getByRole('button', { name: 'Add a person' })
}

async function addPeople(page: Page, count: number) {
  for (let added = 0; added < count; added += 1) {
    await addPersonButtonOf(page).click()
  }
}

async function openWindowAndAddPeople(page: Page, count: number) {
  await openStartWindow(page)
  await addPeople(page, count)
  return startWindowOf(page)
}

async function fillSecondPerson(window: Locator) {
  const second = window.getByRole('group', { name: 'Ski jumper 2' })
  await second.getByLabel('First name').fill('Ola')
  await second.getByLabel('Last name').fill('Lis')
  await second.getByLabel('Country').selectOption('Austria')
}

async function startTwoPeople(page: Page, rivalCount = '1') {
  const window = await openWindowAndAddPeople(page, 1)
  await fillSecondPerson(window)
  await chooseCounts(window, rivalCount)
  await window.getByRole('button', { name: 'Start' }).click()
}

test('a competition of one round against one rival has the own jumper', async ({
  page,
}) => {
  await finishDuel(page)

  const rows = rowsOf(resultsOf(page))
  await expect(rows).toHaveCount(2)
  await expect(rows.filter({ hasText: 'Kamil Wierch' })).toContainText('POL')
})

test('Enter on the final results opens the window without starting', async ({
  page,
}) => {
  await finishDuel(page)
  await page.mouse.click(BESIDE_THE_BUTTON.x, BESIDE_THE_BUTTON.y)

  await page.keyboard.down('Enter')
  await page.keyboard.down('Enter')

  await expect(startWindowOf(page)).toBeVisible()
  await expect(
    startWindowOf(page).getByRole('definition').filter({ hasText: 'Kamil' }),
  ).toBeVisible()
})

test('a small window hides the start window and keeps what was typed', async ({
  page,
}) => {
  const window = await openWindowAndAddPeople(page, 1)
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
  await addPersonButtonOf(page).click()
  await startWindow.getByLabel('First name').fill('Ewa')

  const wasHidden = await makeWindowSmallForMoment(page)

  expect(wasHidden).toBe(true)
  await expect(startWindow.getByLabel('First name')).toHaveValue('Ewa')
})

test('the question about the end closes when the window is too small', async ({
  page,
}) => {
  await startTwoPeople(page)
  await page.getByRole('button', { name: 'End competition' }).click()
  const question = page.getByRole('dialog', { name: 'End competition?' })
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

test('the rivals start at one', async ({ page }) => {
  const rivals = startWindowOf(page).getByLabel('Rivals')
  await openStartWindow(page)

  await rivals.press('Home')

  await expect(rivals).toHaveValue('1')
})

test('the choices are remembered after a reload', async ({ page }) => {
  await startTwoPeople(page)
  await expect(startWindowOf(page)).toBeHidden()

  await openStartWindow(page)

  const window = startWindowOf(page)
  await expect(window.getByLabel('Last name')).toHaveValue('Lis')
  await expect(window.getByLabel('Country')).toHaveValue('AUT')
  await expect(window.getByLabel('Rivals')).toHaveValue('1')
})

test('closing the window stays in the free jump', async ({ page }) => {
  await openStartWindow(page)

  await page.keyboard.press('Escape')

  await expect(startWindowOf(page)).toBeHidden()
  await expect(page.getByRole('region', { name: 'Leaderboard' })).toBeVisible()
})

test('a blank name does not start the competition', async ({ page }) => {
  const window = await openWindowAndAddPeople(page, 1)
  await window.getByLabel('Last name').fill('Lis')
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
  const window = await openWindowAndAddPeople(page, 1)
  await window.getByLabel('Last name').fill('Lis')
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
  const table = tableOnKeyOf(page)
  await expect(table).toBeVisible()
  const rows = rowsOf(table)
  await expect(rows).toHaveCount(3)
  await expect(rows.filter({ hasText: 'Ola Lis' })).toHaveCount(1)
  await page.keyboard.up('Tab')
})

test('the gate says whose turn it is', async ({ page }) => {
  await fixEveryDraw(page, PEOPLE_BEFORE_RIVALS)
  await startTwoPeople(page)
  const kamil = page.getByRole('region', { name: 'Kamil Wierch' })
  const ola = page.getByRole('region', { name: 'Ola Lis' })
  await expect(kamil).toBeVisible()

  await skipToOwnJump(page)
  await jumpToResult(page)
  await page.keyboard.press('Enter')

  await expect(ola).toBeVisible()
  await expect(kamil).toBeHidden()
})

test('the table marks only the person whose result is on the screen', async ({
  page,
}) => {
  await fixEveryDraw(page, PEOPLE_BEFORE_RIVALS)
  await startTwoPeople(page)
  await expect(page.getByRole('region', { name: 'Kamil Wierch' })).toBeVisible()
  await skipToOwnJump(page)
  await jumpToResult(page)

  await page.keyboard.down('Tab')

  const marked = tableOnKeyOf(page).locator('tbody tr[aria-current="true"]')
  await expect(marked).toHaveCount(1)
  await expect(marked).toContainText('Kamil Wierch')
  await page.keyboard.up('Tab')
})

test('adding people takes rivals away so that at most 50 ski jumpers start', async ({
  page,
}) => {
  await openStartWindow(page)
  const rivals = startWindowOf(page).getByLabel('Rivals')
  await rivals.press('End')
  await expect(rivals).toHaveValue('49')

  await addPeople(page, 3)

  await expect(rivals).toHaveValue('46')
  await expect(rivals).toHaveAttribute('max', '46')
})

test('at most three people can be added', async ({ page }) => {
  const window = await openWindowAndAddPeople(page, 3)

  await expect(peopleOf(window)).toHaveCount(3)
  await expect(addPersonButtonOf(page)).toBeHidden()
})

test('a new person starts in the field of the first name', async ({ page }) => {
  const window = startWindowOf(page)
  await openStartWindow(page)

  await addPersonButtonOf(page).click()

  await expect(
    window
      .getByRole('group', { name: 'Ski jumper 2' })
      .getByLabel('First name'),
  ).toBeFocused()
})

test('removing a person keeps the others', async ({ page }) => {
  const window = await openWindowAndAddPeople(page, 2)
  await window
    .getByRole('group', { name: 'Ski jumper 2' })
    .getByLabel('First name')
    .fill('Ola')
  await window
    .getByRole('group', { name: 'Ski jumper 3' })
    .getByLabel('First name')
    .fill('Ewa')

  await window.getByRole('button', { name: 'Remove ski jumper 2' }).click()

  await expect(peopleOf(window)).toHaveCount(1)
  await expect(
    window
      .getByRole('group', { name: 'Ski jumper 2' })
      .getByLabel('First name'),
  ).toHaveValue('Ewa')
})

test('after removing a person the focus goes to the button for adding', async ({
  page,
}) => {
  const window = await openWindowAndAddPeople(page, 1)

  await window.getByRole('button', { name: 'Remove ski jumper 2' }).click()

  await expect(addPersonButtonOf(page)).toBeFocused()
})

test('a double click on the cross removes only one person', async ({
  page,
}) => {
  const window = await openWindowAndAddPeople(page, 3)

  await window.getByRole('button', { name: 'Remove ski jumper 2' }).dblclick()

  await expect(peopleOf(window)).toHaveCount(2)
})

test('the buttons of a watched jump stand above the bar and within its width', async ({
  page,
}) => {
  await fixEveryDraw(page, RIVALS_BEFORE_PEOPLE)
  await startTwoPeople(page, '10')
  const skip = page.getByRole('button', { name: 'Skip this jump' })
  const bar = page.getByRole('region').filter({ hasText: 'To lead' })
  await expect(skip).toBeVisible()
  await expect(bar).toBeVisible()

  const skipBox = await skip.boundingBox()
  const barBox = await bar.boundingBox()

  expect((skipBox?.x ?? Infinity) + (skipBox?.width ?? 0)).toBeLessThanOrEqual(
    (barBox?.x ?? 0) + (barBox?.width ?? 0),
  )
  expect((skipBox?.y ?? Infinity) + (skipBox?.height ?? 0)).toBeLessThanOrEqual(
    barBox?.y ?? 0,
  )
})

test('the people are remembered after a reload', async ({ page }) => {
  await startTwoPeople(page)
  await expect(startWindowOf(page)).toBeHidden()

  await openStartWindow(page)

  await expect(
    startWindowOf(page)
      .getByRole('group', { name: 'Ski jumper 2' })
      .getByLabel('First name'),
  ).toHaveValue('Ola')
})

test('a person without a name does not start the competition', async ({
  page,
}) => {
  const window = await openWindowAndAddPeople(page, 1)

  await window.getByRole('button', { name: 'Start' }).click()

  await expect(window).toBeVisible()
  await expect(
    window.getByRole('group', { name: 'Ski jumper 2' }).getByRole('alert'),
  ).toHaveText('Enter a name')
  await expect(window.getByRole('alert')).toHaveCount(1)
})

test('the own ski jumper stands on the list with the number', async ({
  page,
}) => {
  await openStartWindow(page)

  await expect(startWindowOf(page).getByRole('definition')).toHaveText([
    '1',
    'Kamil',
    'Wierch',
    'Poland',
  ])
})

test('a number that is taken does not start the competition', async ({
  page,
}) => {
  const window = await openWindowAndAddPeople(page, 1)
  await fillSecondPerson(window)
  await window.getByLabel('No.').fill('1')

  await window.getByRole('button', { name: 'Start' }).click()

  await expect(window).toBeVisible()
  await expect(window.getByRole('alert')).toHaveText('This number is taken')
})

for (const { change, freeTheNumber } of [
  {
    change: 'another number of the first guest',
    freeTheNumber: (window: Locator) =>
      window
        .getByRole('group', { name: 'Ski jumper 2' })
        .getByLabel('No.')
        .fill('8'),
  },
  {
    change: 'removing the first guest',
    freeTheNumber: (window: Locator) =>
      window.getByRole('button', { name: 'Remove ski jumper 2' }).click(),
  },
]) {
  test(`${change} takes back the message about a taken number`, async ({
    page,
  }) => {
    const window = await openWindowAndAddPeople(page, 2)
    for (const number of await window.getByLabel('No.').all()) {
      await number.fill('7')
    }
    await window.getByRole('button', { name: 'Start' }).click()
    const message = window.getByText('This number is taken')
    await expect(message).toHaveCount(1)

    await freeTheNumber(window)

    await expect(message).toHaveCount(0)
  })
}

test('the number of a guest shows in the bar', async ({ page }) => {
  await fixEveryDraw(page, PEOPLE_BEFORE_RIVALS)
  const window = await openWindowAndAddPeople(page, 1)
  await fillSecondPerson(window)
  await window.getByLabel('No.').fill('27')
  await chooseCounts(window, '1')
  await window.getByRole('button', { name: 'Start' }).click()

  await skipToOwnJump(page)
  await jumpToResult(page)
  await page.keyboard.press('Enter')

  await expect(page.getByRole('region', { name: 'Ola Lis' })).toContainText(
    '27',
  )
})
