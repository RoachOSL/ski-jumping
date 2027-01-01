import type { Page } from '@playwright/test'
import { expect, test } from './gameTest.ts'
import {
  chooseMode,
  jumpToResult,
  resultOf,
  startWindowOf,
  tableOnKeyOf,
} from './jumpSteps.ts'

const LANGUAGES = [
  {
    locale: 'en-US',
    toLead: 'To lead',
    result: 'Result',
    training: 'Training',
  },
  {
    locale: 'pl-PL',
    toLead: 'Do prowadzenia',
    result: 'Wynik',
    training: 'Trening',
  },
]

const WIDEST_NAME = {
  firstName: 'Wolfgangmaximili',
  lastName: 'Hammerschmidtman',
}
const LONGEST_NAMES = [
  { firstName: 'Maksymiliana Jan', lastName: 'Brzęczyszczykiew' },
  WIDEST_NAME,
]

const WIDEST_LAST_NAME = { firstName: 'Jo', lastName: 'N'.repeat(16) }

async function openGameAs(
  page: Page,
  name: (typeof LONGEST_NAMES)[number],
  personCount = 1,
  roundCount = 1,
) {
  await page.addInitScript(
    (save) => {
      localStorage.setItem('saved-game', save)
    },
    JSON.stringify({
      version: 2,
      ownJumper: { ...name, country: 'NOR', number: 88 },
      jumpers: Array(personCount).fill({ ...name, country: 'NOR' }),
      competition: { rivalCount: personCount > 1 ? 0 : 1, roundCount },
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
    const isInLargeTable =
      text.parentElement?.closest('[role="group"] table') !== null
    text.nodeValue = (text.nodeValue ?? '')
      .replace(/^[-+−]?\d+([.,])\d/, isInLargeTable ? '188$18' : '-188$18')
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
      [...document.querySelectorAll<HTMLElement>('.line-clamp-2, li')].filter(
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

for (const { locale, toLead, result, training } of LANGUAGES) {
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

    test('the training result shows the widest numbers', async ({ page }) => {
      await openGameAs(page, WIDEST_NAME)
      await page.getByRole('button', { name: training, exact: true }).click()
      await page.locator('canvas').click()
      await expect(page.getByRole('region', { name: result })).toBeVisible({
        timeout: 60_000,
      })

      await expectNoCutText(page, toLead)
    })
  })
}

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1280, height: 1024 },
]) {
  test(`the longest name in the corner leaves the bar free at ${viewport.width} × ${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await openGameAs(page, WIDEST_NAME)
    const corner = page.getByRole('button', { name: /^Change ski jumper/ })
    const bar = page.getByRole('region', { name: WIDEST_NAME.lastName })
    await page.evaluate(() => document.fonts.ready)
    const cornerBox = await corner.boundingBox()
    const barBox = await bar.boundingBox()

    expect(cornerBox?.x).toBeGreaterThan(
      (barBox?.x ?? Infinity) + (barBox?.width ?? 0),
    )
  })
}

test('two people with the same long name keep their numbers on the result', async ({
  page,
}) => {
  await openGameAs(page, WIDEST_LAST_NAME, 2)
  await chooseMode(page, 'Competition')
  await startWindowOf(page).getByRole('button', { name: 'Start' }).click()
  await jumpToResult(page)
  await expectNoCutText(page, 'To lead')
  await page.keyboard.press('Enter')
  await jumpToResult(page)

  await expectNoCutText(page, 'To lead')
})

test('the large table of four rounds shows the longest names', async ({
  page,
}) => {
  await openGameAs(page, WIDEST_LAST_NAME, 2, 4)
  await chooseMode(page, 'Competition')
  await startWindowOf(page).getByRole('button', { name: 'Start' }).click()
  await jumpToResult(page)
  await page.keyboard.down('Tab')
  await expect(tableOnKeyOf(page)).toBeVisible()

  await expectNoCutText(page, 'To lead')
})

test('the number after the widest name is whole on the result', async ({
  page,
}) => {
  await openGameAs(page, { firstName: 'Jo', lastName: 'W'.repeat(16) }, 2)
  await chooseMode(page, 'Competition')
  await startWindowOf(page).getByRole('button', { name: 'Start' }).click()
  await jumpToResult(page)
  const number = resultOf(page).getByText('(2)', { exact: true })
  const isSecondNamesakeStillToJump = !(await number.isVisible())
  if (isSecondNamesakeStillToJump) {
    await page.keyboard.press('Enter')
    await jumpToResult(page)
  }

  await expect(number).toBeVisible()
  const nameBox = await number.locator('..').boundingBox()
  const numberBox = await number.boundingBox()
  expect(rightEdgeOf(numberBox)).toBeLessThanOrEqual(rightEdgeOf(nameBox))
  await expect(number).toBeInViewport({ ratio: 1 })
})

function rightEdgeOf(box: { x: number; width: number } | null): number {
  return box ? box.x + box.width : Number.NaN
}
