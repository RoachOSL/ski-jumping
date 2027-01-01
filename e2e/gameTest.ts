import { test as base, type Page } from '@playwright/test'

export { expect } from '@playwright/test'

function simulatePointerLock() {
  let lockedElement: Element | null = null
  const setLocked = (element: Element | null) => {
    lockedElement = element
    document.dispatchEvent(new Event('pointerlockchange'))
  }
  Object.defineProperty(document, 'pointerLockElement', {
    get: () => lockedElement,
  })
  Element.prototype.requestPointerLock = function () {
    setLocked(this)
    return Promise.resolve()
  }
  document.exitPointerLock = () => setLocked(null)
}

export async function drawTheSameWindEveryTime(page: Page) {
  await fixEveryDraw(page, 0.001)
}

export async function fixEveryDraw(page: Page, draw: number) {
  await page.addInitScript((value) => {
    Math.random = () => value
  }, draw)
}

const DEFAULT_JUMPER = {
  firstName: 'Kamil',
  lastName: 'Wierch',
  country: 'POL',
}

const SAVE_WITH_JUMPER = {
  version: 2,
  ownJumper: { ...DEFAULT_JUMPER, number: 1 },
  jumpers: [DEFAULT_JUMPER],
  competition: { rivalCount: 19, roundCount: 2 },
}

function saveUnlessSaved(save: string) {
  if (localStorage.getItem('saved-game') === null) {
    localStorage.setItem('saved-game', save)
  }
}

export const test = base.extend<{ hasChosenJumper: boolean }>({
  hasChosenJumper: [true, { option: true }],
  page: async ({ page, hasChosenJumper }, provide) => {
    await page.addInitScript(simulatePointerLock)
    if (hasChosenJumper) {
      await page.addInitScript(
        saveUnlessSaved,
        JSON.stringify(SAVE_WITH_JUMPER),
      )
    }
    await provide(page)
  },
})
