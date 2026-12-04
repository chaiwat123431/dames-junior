import { useState } from 'react'
import type { GameOutcome } from './game/GameOutcome'
import type { GameSettings } from './game/GameSettings'
import { ApiScoreService } from './scoring/ApiScoreService'
import { InMemoryScoreService, type ScoreService } from './scoring/ScoreService'
import { type Preferences, PreferencesStore, browserStorage } from './settings/Preferences'
import { soundPlayerFor } from './settings/sounds'
import { ComingSoon } from './screens/ComingSoon'
import { GameOver } from './screens/GameOver'
import { GameScreen } from './screens/GameScreen'
import { GameSetup } from './screens/GameSetup'
import { Leaderboard } from './screens/Leaderboard'
import { MainMenu } from './screens/MainMenu'
import { Settings } from './screens/Settings'
import { Tutorial } from './screens/Tutorial'

type Screen = 'menu' | 'setup' | 'game' | 'gameOver' | 'tutorial' | 'leaderboard' | 'settings'


// The only place that decides which leaderboard is used. On Vercel the scores
// go to the server; with "npm run dev" there is no server, so they stay in memory.
const scoreService: ScoreService = import.meta.env.DEV ? new InMemoryScoreService() : new ApiScoreService()

// The preferences of the Paramètres screen are kept in this browser only.
const preferencesStore = new PreferencesStore(browserStorage())

function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [settings, setSettings] = useState<GameSettings | null>(null)
  const [outcome, setOutcome] = useState<GameOutcome | null>(null)
  const [preferences, setPreferences] = useState<Preferences>(() => preferencesStore.load())

  const sounds = soundPlayerFor(preferences.sound)

  const changePreferences = (next: Preferences) => {
    setPreferences(next)
    preferencesStore.save(next)
  }

  const goToMenu = () => setScreen('menu')

  if (screen === 'menu') {
    return (
      <MainMenu
        onPlay={() => setScreen('setup')}
        onTutorial={() => setScreen('tutorial')}
        onLeaderboard={() => setScreen('leaderboard')}
        onSettings={() => setScreen('settings')}
      />
    )
  }

  if (screen === 'setup') {
    return (
      <GameSetup
        onStart={(chosen) => {
          setSettings(chosen)
          setScreen('game')
        }}
        onBack={goToMenu}
      />
    )
  }

  if (screen === 'game' && settings) {
    return (
      <GameScreen
        settings={settings}
        preferences={preferences}
        sounds={sounds}
        onFinish={(finished) => {
          setOutcome(finished)
          setScreen('gameOver')
        }}
        onBack={goToMenu}
      />
    )
  }

  if (screen === 'gameOver' && outcome) {
    return (
      <GameOver
        outcome={outcome}
        scoreService={scoreService}
        onReplay={() => setScreen('game')}
        onLeaderboard={() => setScreen('leaderboard')}
        onMenu={goToMenu}
      />
    )
  }

  if (screen === 'tutorial') {
    return <Tutorial theme={preferences.theme} onPlay={() => setScreen('setup')} onBack={goToMenu} />
  }

  if (screen === 'leaderboard') {
    return <Leaderboard scoreService={scoreService} onPlay={() => setScreen('setup')} onBack={goToMenu} />
  }

  if (screen === 'settings') {
    return <Settings preferences={preferences} onChange={changePreferences} onBack={goToMenu} />
  }

  return <ComingSoon title="Partie" onBack={goToMenu} />
}

export default App