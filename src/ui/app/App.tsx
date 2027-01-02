import { useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { GameView } from './GameView.tsx'
import { LanguageButton } from '@/ui/i18n/LanguageButton.tsx'
import { useTabFocusMark } from '@/ui/shared/hooks/useTabFocusMark.ts'
import { Notice } from './screens/Notice.tsx'

const largeScreen = window.matchMedia(
  '(min-width: 1280px) and (min-height: 720px)',
)

function subscribeToScreen(onChange: () => void) {
  largeScreen.addEventListener('change', onChange)
  return () => largeScreen.removeEventListener('change', onChange)
}

export function App() {
  const { t } = useTranslation()
  useTabFocusMark()
  const isLargeScreen = useSyncExternalStore(
    subscribeToScreen,
    () => largeScreen.matches,
  )
  const [hasOpenedGame, setHasOpenedGame] = useState(isLargeScreen)
  if (isLargeScreen && !hasOpenedGame) {
    setHasOpenedGame(true)
  }

  return (
    <main>
      <h1 className="sr-only">{t('title')}</h1>
      {hasOpenedGame && <GameView isCovered={!isLargeScreen} />}
      {!isLargeScreen && (
        <Notice
          title={t('smallScreen.title')}
          description={t('smallScreen.description')}
        />
      )}
      <LanguageButton className="top-6 right-6 h-12" />
    </main>
  )
}
