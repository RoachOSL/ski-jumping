import { useTranslation } from 'react-i18next'
import { OptionSwitch } from '@/ui/shared/components/OptionSwitch.tsx'

export type JumpMode = 'free-jump' | 'competition' | 'training'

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
      className="absolute top-6 right-21 flex h-12 bg-panel backdrop-blur-[9px]"
    />
  )
}
