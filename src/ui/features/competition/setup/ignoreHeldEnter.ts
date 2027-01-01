import type { KeyboardEvent } from 'react'

export function ignoreHeldEnter(event: KeyboardEvent) {
  if (event.repeat && event.key === 'Enter') {
    event.preventDefault()
  }
}
