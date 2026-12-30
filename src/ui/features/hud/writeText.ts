export function writeText(element: HTMLElement | null, text: string) {
  if (element && element.textContent !== text) {
    element.textContent = text
  }
}
