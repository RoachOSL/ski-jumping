import type { Page } from '@playwright/test'

const REPORTED_TYPES = ['error', 'warning']
const SLOW_SCREENSHOT_WARNING = 'GPU stall due to ReadPixels'

export function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', ({ message }) => errors.push(message))
  page.on('console', (message) => {
    const isFromDriver = message.text().includes(SLOW_SCREENSHOT_WARNING)
    if (REPORTED_TYPES.includes(message.type()) && !isFromDriver) {
      errors.push(message.text())
    }
  })
  return errors
}

export function findCutTexts(area: string) {
  const textsForMeasuring = [
    ...document.querySelectorAll<HTMLElement>('.invisible'),
  ]
  textsForMeasuring.forEach((text) => (text.style.display = 'none'))
  const cutTexts = [...document.querySelectorAll<HTMLElement>(area)]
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
  textsForMeasuring.forEach((text) => (text.style.display = ''))
  return cutTexts
}

type ScreenButton = { name: string; problem: string | null }

export function readButtons(): ScreenButton[] {
  const root = [...document.querySelectorAll('dialog[open]')].at(-1)
  return [...(root ?? document.body).querySelectorAll('button')]
    .filter((button) => button.closest('[inert]') === null)
    .filter((button) => button.getBoundingClientRect().width > 0)
    .map((button) => ({ name: nameOf(button), problem: problemOf(button) }))

  function nameOf(button: HTMLButtonElement) {
    const copy = button.cloneNode(true) as HTMLButtonElement
    copy
      .querySelectorAll('[aria-hidden="true"]')
      .forEach((hidden) => hidden.remove())
    return (button.ariaLabel ?? copy.textContent).trim()
  }

  function problemOf(button: HTMLButtonElement) {
    const { left, top, right, bottom } = button.getBoundingClientRect()
    const isInside =
      left >= -1 &&
      top >= -1 &&
      right <= innerWidth + 1 &&
      bottom <= innerHeight + 1
    if (!isInside) {
      return 'outside the window'
    }
    const onTop = document.elementFromPoint(
      (left + right) / 2,
      (top + bottom) / 2,
    )
    return button.contains(onTop) ? null : 'covered'
  }
}
