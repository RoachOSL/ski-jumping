import { useEffect, useEffectEvent } from 'react'

const RESULT_VIEW_MILLISECONDS = 3000
const LATE_CLICK_MILLISECONDS = 800

export function useAutomaticNext(isActive: boolean, onNext: () => void): void {
  const goToNext = useEffectEvent(() => {
    ignoreLateClicks()
    onNext()
  })

  useEffect(() => {
    if (!isActive) {
      return
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    const stopWaiting = () => clearTimeout(timer)
    const startWaiting = () => {
      stopWaiting()
      timer = setTimeout(() => goToNext(), RESULT_VIEW_MILLISECONDS)
    }
    if (document.hasFocus()) {
      startWaiting()
    }
    window.addEventListener('focus', startWaiting)
    window.addEventListener('blur', stopWaiting)
    return () => {
      stopWaiting()
      window.removeEventListener('focus', startWaiting)
      window.removeEventListener('blur', stopWaiting)
    }
  }, [isActive])
}

function ignoreLateClicks(): void {
  const listener = new AbortController()
  window.addEventListener('pointerdown', (event) => event.stopPropagation(), {
    capture: true,
    signal: listener.signal,
  })
  setTimeout(() => listener.abort(), LATE_CLICK_MILLISECONDS)
}
