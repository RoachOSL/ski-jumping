import { useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { GameView } from './GameView.tsx'
import { chooseLanguage } from './i18n/i18n.ts'
import { Notice } from './Notice.tsx'

const largeScreen = window.matchMedia(
  '(min-width: 1280px) and (min-height: 720px)',
)

function subscribeToScreen(onChange: () => void) {
  largeScreen.addEventListener('change', onChange)
  return () => largeScreen.removeEventListener('change', onChange)
}

export function App() {
  const { t, i18n } = useTranslation()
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
      <h1 className="visually-hidden">{t('title')}</h1>
      {hasOpenedGame && <GameView isCovered={!isLargeScreen} />}
      {!isLargeScreen && (
        <Notice
          title={t('smallScreen.title')}
          description={t('smallScreen.description')}
        />
      )}
      <button
        type="button"
        className="language-button"
        onClick={() =>
          void chooseLanguage(i18n.language === 'pl' ? 'en' : 'pl')
        }
      >
        {t('switchLanguage')}
      </button>
    </main>
  )
}
