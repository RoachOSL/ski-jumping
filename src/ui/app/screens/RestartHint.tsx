import { useTranslation } from 'react-i18next'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { RESTART_KEY } from '@/ui/shared/hooks/useGameKey.ts'

export function RestartHint() {
  const { t } = useTranslation()

  return (
    <Panel className="pointer-events-none absolute top-6 left-6 flex items-center gap-3.5 px-5 py-3.5 text-lg font-semibold">
      <kbd className="grid size-8 place-items-center bg-primary font-bold text-primary-foreground [font-family:inherit]">
        {RESTART_KEY}
      </kbd>
      {t('restartHint')}
    </Panel>
  )
}
