import { Button } from './Button.tsx'
import { ButtonGroup } from './ButtonGroup.tsx'
import { Tooltip } from './Tooltip.tsx'

type OptionSwitchProps<Option extends string | number> = {
  label: string
  options: readonly Option[]
  value: Option
  textOf: (option: Option) => string
  tooltipOf?: (option: Option) => string
  onChange: (option: Option) => void
  className: string
}

export function OptionSwitch<Option extends string | number>({
  label,
  options,
  value,
  textOf,
  tooltipOf,
  onChange,
  className,
}: OptionSwitchProps<Option>) {
  return (
    <ButtonGroup label={label} className={className}>
      {options.map((option) => (
        <Button
          key={option}
          variant="joined"
          aria-pressed={option === value}
          aria-description={tooltipOf?.(option)}
          onClick={() => {
            if (option !== value) {
              onChange(option)
            }
          }}
        >
          {textOf(option)}
          {tooltipOf && <Tooltip text={tooltipOf(option)} />}
        </Button>
      ))}
    </ButtonGroup>
  )
}
