import { cn } from '../utils/cn.ts'
import { HOVER_GLOW } from './Button.tsx'

type OptionSwitchProps<Option extends string | number> = {
  label: string
  options: readonly Option[]
  value: Option
  textOf: (option: Option) => string
  onChange: (option: Option) => void
  className: string
}

export function OptionSwitch<Option extends string | number>({
  label,
  options,
  value,
  textOf,
  onChange,
  className,
}: OptionSwitchProps<Option>) {
  return (
    <div role="group" aria-label={label} className={className}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => {
            if (option !== value) {
              onChange(option)
            }
          }}
          className={cn(
            'cursor-pointer border-0 bg-transparent px-5 text-lg font-bold text-foreground hover:bg-background/60 aria-pressed:bg-primary aria-pressed:text-primary-foreground forced-colors:aria-pressed:underline focus-visible:outline-3 focus-visible:outline-ring',
            HOVER_GLOW,
          )}
        >
          {textOf(option)}
        </button>
      ))}
    </div>
  )
}
