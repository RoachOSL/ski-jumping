import { useEffect } from 'react'

const TAB_FOCUS = 'data-tab-focus'

export function useTabFocusMark(): void {
  useEffect(() => {
    const root = document.documentElement
    let tabPress: KeyboardEvent | null = null
    function followKey(event: KeyboardEvent) {
      tabPress = event.type === 'keydown' && event.key === 'Tab' ? event : null
    }
    function showMark() {
      if (tabPress && !tabPress.defaultPrevented) {
        root.setAttribute(TAB_FOCUS, '')
      }
    }
    function hideMark() {
      tabPress = null
      root.removeAttribute(TAB_FOCUS)
    }
    window.addEventListener('keydown', followKey, true)
    window.addEventListener('keyup', followKey, true)
    window.addEventListener('focusin', showMark)
    window.addEventListener('pointerdown', hideMark, true)
    return () => {
      window.removeEventListener('keydown', followKey, true)
      window.removeEventListener('keyup', followKey, true)
      window.removeEventListener('focusin', showMark)
      window.removeEventListener('pointerdown', hideMark, true)
      hideMark()
    }
  }, [])
}
