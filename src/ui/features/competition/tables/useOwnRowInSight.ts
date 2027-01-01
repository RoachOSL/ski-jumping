import { useLayoutEffect, useRef } from 'react'

const CURRENT_ROW_SELECTOR = '[aria-current="true"]'

export function useOwnRowInSight(highlightedId: string | null) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const scrollElement = scrollRef.current
    if (!scrollElement) return

    const row = scrollElement.querySelector<HTMLElement>(CURRENT_ROW_SELECTOR)
    if (!row) return

    const headHeight = scrollElement.querySelector('thead')?.offsetHeight ?? 0
    const rowTop = row.offsetTop
    const rowHeight = row.offsetHeight
    const visibleTop = scrollElement.scrollTop + headHeight
    const visibleBottom = scrollElement.scrollTop + scrollElement.clientHeight

    if (rowTop >= visibleTop && rowTop + rowHeight <= visibleBottom) return

    const middleOfView = (headHeight + scrollElement.clientHeight) / 2
    scrollElement.scrollTop = rowTop + rowHeight / 2 - middleOfView
  }, [highlightedId])

  return scrollRef
}
