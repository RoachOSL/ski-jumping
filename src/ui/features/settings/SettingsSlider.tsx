import { useId } from 'react'

type SettingsSliderProps = {
  label: string
  range: { min: number; max: number; step: number }
  value: number
  displayValue?: string
  onChange: (value: number) => void
}

export function SettingsSlider({
  label,
  range: { min, max, step },
  value,
  displayValue = String(value),
  onChange,
}: SettingsSliderProps) {
  const id = useId()

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_7.5rem_4rem] items-center gap-2">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={displayValue}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
      <output htmlFor={id} className="text-right tabular-nums">
        {displayValue}
      </output>
    </div>
  )
}
