import { useTranslation } from 'react-i18next'
import { OptionSwitch } from '@/ui/shared/components/OptionSwitch.tsx'
import type { JumpMode } from './jumpMode.ts'

const MODES: JumpMode[] = ['free-jump', 'competition', 'training']

type JumpModeSwitchProps = {
  mode: JumpMode
  onChange: (mode: JumpMode) => void
}

export function JumpModeSwitch({ mode, onChange }: JumpModeSwitchProps) {
  const { t } = useTranslation()

  return (
    <OptionSwitch
      label={t('mode.title')}
      options={MODES}
      value={mode}
      textOf={(option) => t(`mode.${option}`)}
      onChange={onChange}
      className="absolute top-6 right-22.75 h-12 w-85.5 text-lg"
    />
  )
}
