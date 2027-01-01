import type { ComponentProps } from 'react'

type SliderProps = Omit<ComponentProps<'input'>, 'type' | 'className'> & {
  shownValue: number
}

export function Slider({ shownValue, ...props }: SliderProps) {
  return (
    <span className="outlined flex h-12 items-center gap-4 bg-field pr-4">
      <span
        aria-hidden
        className="grid h-full w-14 place-items-center border-r border-border bg-value text-[1.625rem]/none font-extrabold text-foreground tabular-nums"
      >
        {shownValue}
      </span>
      <input
        {...props}
        type="range"
        className="h-full min-w-0 flex-1 cursor-pointer accent-primary"
      />
    </span>
  )
}
