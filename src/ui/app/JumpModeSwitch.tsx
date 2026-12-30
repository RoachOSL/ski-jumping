import { useTranslation } from 'react-i18next'
import { HOVER_GLOW } from '@/ui/shared/Button.tsx'

export type JumpMode = 'free-jump' | 'competition' | 'training'

const MODES: JumpMode[] = ['free-jump', 'competition', 'training']

type JumpModeSwitchProps = {
  mode: JumpMode
  onChange: (mode: JumpMode) => void
}

export function JumpModeSwitch({ mode, onChange }: JumpModeSwitchProps) {
  const { t } = useTranslation()

  return (
    <div
      role="group"
      aria-label={t('mode.title')}
      className="absolute top-6 right-21 flex h-12 bg-panel backdrop-blur-[9px]"
    >
      {MODES.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === mode}
          onClick={() => {
            if (option !== mode) {
              onChange(option)
            }
          }}
          className={`cursor-pointer border-0 bg-transparent px-5 text-lg font-bold text-foreground hover:bg-background/60 aria-pressed:bg-primary aria-pressed:text-primary-foreground forced-colors:aria-pressed:underline focus-visible:outline-3 focus-visible:outline-ring ${HOVER_GLOW}`}
        >
          {t(`mode.${option}`)}
        </button>
      ))}
    </div>
  )
}
