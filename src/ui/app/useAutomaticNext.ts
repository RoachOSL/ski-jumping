import { useEffect, useEffectEvent } from 'react'

const RESULT_VIEW_MILLISECONDS = 5000

export function useAutomaticNext(isActive: boolean, onNext: () => void): void {
  const goToNext = useEffectEvent(() => {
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
