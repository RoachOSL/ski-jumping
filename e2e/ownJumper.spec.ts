import type { Page } from '@playwright/test'
import { expect, test } from './gameTest.ts'
import { startHintOf, startWindowOf, chooseMode } from './jumpSteps.ts'

function ownJumperWindowOf(page: Page) {
  return page.getByRole('dialog', { name: 'Your ski jumper' })
}

function changeButtonOf(page: Page) {
  return page.getByRole('button', { name: /^Change ski jumper/ })
}

function barOf(page: Page, name: string) {
  return page.getByRole('region', { name })
}

async function fillOwnJumper(page: Page) {
  const window = ownJumperWindowOf(page)
  await window.getByLabel('No.').fill('27')
  await window.getByLabel('First name').fill('Anna')
  await window.getByLabel('Last name').fill('Nowak')
  await window.getByLabel('Country').selectOption('Norway')
  await window.getByRole('button', { name: 'Start' }).click()
}

test.describe('the first start', () => {
  test.use({ hasChosenJumper: false })

  test('asks who jumps and shows the answer in the bar', async ({ page }) => {
    await page.goto('/')
    await fillOwnJumper(page)

    await expect(barOf(page, 'Anna Nowak')).toContainText('27')
    await expect(barOf(page, 'Anna Nowak')).toContainText('NOR')
  })

  test('the language can be changed in the first window', async ({ page }) => {
    await page.goto('/')
    const window = ownJumperWindowOf(page)
    await window.getByLabel('First name').fill('Anna')
    await window.getByRole('button', { name: 'przełącz na polski' }).click()

    const polishWindow = page.getByRole('dialog', { name: 'Twój skoczek' })
    await expect(polishWindow.getByLabel('Imię')).toHaveValue('Anna')
  })

  test('the first window starts in the field of the number', async ({
    page,
  }) => {
    await page.goto('/')

    await expect(ownJumperWindowOf(page).getByLabel('No.')).toBeFocused()
  })

  test('the game asks only once', async ({ page }) => {
    await page.goto('/')
    await fillOwnJumper(page)
    await page.reload()

    await expect(barOf(page, 'Anna Nowak')).toBeVisible()
    await expect(ownJumperWindowOf(page)).toBeHidden()
  })

  test('Escape leads to the first jump of the suggested jumper', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(ownJumperWindowOf(page)).toBeVisible()
    await page.keyboard.press('Escape')

    await expect(startHintOf(page)).toBeVisible()
    await expect(barOf(page, 'Kamil Wierch')).toBeVisible()
  })
})

for (const { field, text, message } of [
  { field: 'No.', text: '0', message: 'Enter a number from 1 to 99' },
  { field: 'No.', text: '', message: 'Enter a number from 1 to 99' },
  { field: 'Last name', text: ' ', message: 'Enter a name' },
]) {
  test(`"${text}" in "${field}" is not accepted`, async ({ page }) => {
    await page.goto('/')
    await changeButtonOf(page).click()
    const input = ownJumperWindowOf(page).getByLabel(field)
    await input.fill(text)
    await input.press('Enter')

    await expect(ownJumperWindowOf(page).getByRole('alert')).toHaveText(message)
    await expect(input).toHaveAccessibleDescription(message)
  })
}

test('a wrong number and a missing name each have their own message', async ({
  page,
}) => {
  await page.goto('/')
  await changeButtonOf(page).click()
  const window = ownJumperWindowOf(page)
  await window.getByLabel('No.').fill('0')
  await window.getByLabel('Last name').fill('')

  await window.getByRole('button', { name: 'Start' }).click()

  await expect(window.getByLabel('No.')).toHaveAccessibleDescription(
    'Enter a number from 1 to 99',
  )
  await expect(window.getByLabel('Last name')).toHaveAccessibleDescription(
    'Enter a name',
  )
})

test('the new competition has the changed ski jumper in its first row', async ({
  page,
}) => {
  await page.goto('/')
  await changeButtonOf(page).click()
  await fillOwnJumper(page)
  await chooseMode(page, 'Competition')

  await expect(startWindowOf(page).getByRole('definition')).toHaveText([
    '27',
    'Anna',
    'Nowak',
    'Norway',
  ])
})
