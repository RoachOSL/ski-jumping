import type { Page } from '@playwright/test'
import { expect, test } from './gameTest.ts'

const LANGUAGES = [
  { locale: 'en-US', toLead: 'To lead', result: 'Result' },
  { locale: 'pl-PL', toLead: 'Do prowadzenia', result: 'Wynik' },
]

const WIDEST_NAME = {
  firstName: 'Wolfgangmaximili',
  lastName: 'Hammerschmidtman',
}
const LONGEST_NAMES = [
  { firstName: 'Maksymiliana Jan', lastName: 'Brzęczyszczykiew' },
  WIDEST_NAME,
]

async function openGameAs(page: Page, name: (typeof LONGEST_NAMES)[number]) {
  await page.addInitScript(
    (save) => {
      localStorage.setItem('saved-game', save)
    },
    JSON.stringify({
      version: 1,
      jumpers: [{ ...name, country: 'NOR' }],
      competition: { rivalCount: 1, roundCount: 1 },
    }),
  )
  await page.goto('/')
}

function fillWithWidestNumbers(toLead: string) {
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (texts.nextNode()) {
    const text = texts.currentNode
    const isLengthToLead =
      text.parentElement?.parentElement?.textContent?.startsWith(toLead)
    text.nodeValue = (text.nodeValue ?? '')
      .replace(/^-?\d+([.,])\d/, '-188$18')
      .replace(/^–$/, isLengthToLead ? '188.8 m' : '88')
      .replace(/^\d{1,2}$/, '88')
  }
}

function findCutTexts() {
  return [...document.querySelectorAll<HTMLElement>('section *')]
    .filter((element) => element.closest('.sr-only, svg') === null)
    .filter(
      (element) =>
        element.scrollWidth > element.clientWidth + 1 &&
        element.clientWidth > 0,
    )
    .concat(
      [...document.querySelectorAll<HTMLElement>('.line-clamp-2')].filter(
        (element) => element.scrollHeight > element.clientHeight + 1,
      ),
    )
    .map((element) => element.innerText)
}

async function expectNoCutText(page: Page, toLead: string) {
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(fillWithWidestNumbers, toLead)
  expect(await page.evaluate(findCutTexts)).toEqual([])
}

for (const { locale, toLead, result } of LANGUAGES) {
  test.describe(locale, () => {
    test.use({ locale })

    for (const name of LONGEST_NAMES) {
      test(`the bar at the gate shows the whole name ${name.lastName}`, async ({
        page,
      }) => {
        await openGameAs(page, name)
        await expect(page.getByText(toLead)).toBeVisible()

        await expectNoCutText(page, toLead)
      })
    }

    test('the result shows the longest name and the widest numbers', async ({
      page,
    }) => {
      await openGameAs(page, WIDEST_NAME)
      await page.locator('canvas').click()
      await expect(page.getByRole('region', { name: result })).toBeVisible({
        timeout: 60_000,
      })

      await expectNoCutText(page, toLead)
    })
  })
}
