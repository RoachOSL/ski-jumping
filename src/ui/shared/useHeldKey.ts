import { useEffect, useState } from 'react'

export const TABLE_KEY = 'Tab'

export function useHeldKey(key: string, isActive: boolean): boolean {
  const [isHeld, setIsHeld] = useState(false)

  useEffect(() => {
    if (!isActive) {
      return
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== key) {
        return
      }
      const isShortcut =
        event.ctrlKey || event.altKey || event.metaKey || event.shiftKey
      if (isShortcut) {
        return
      }
      event.preventDefault()
      setIsHeld(true)
    }
    function handleKeyUp(event: KeyboardEvent) {
      if (event.key === key) {
        setIsHeld(false)
      }
    }
    function handleBlur() {
      setIsHeld(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('blur', handleBlur)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', handleBlur)
      setIsHeld(false)
    }
  }, [key, isActive])

  return isActive && isHeld
}
