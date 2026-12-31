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

export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.addInitScript(simulatePointerLock)
    await provide(page)
  },
})
