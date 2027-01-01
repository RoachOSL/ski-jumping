const LATE_CLICK_MILLISECONDS = 800

export function ignoreLateClicks(): void {
  const listener = new AbortController()
  window.addEventListener('pointerdown', (event) => event.stopPropagation(), {
    capture: true,
    signal: listener.signal,
  })
  setTimeout(() => listener.abort(), LATE_CLICK_MILLISECONDS)
}
