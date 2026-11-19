import { useState } from 'react'
import type { GameSettings } from './game/GameSettings'
import { ComingSoon } from './screens/ComingSoon'
import { GameSetup } from './screens/GameSetup'
import { MainMenu } from './screens/MainMenu'

type Screen = 'menu' | 'setup' | 'game' | 'tutorial' | 'leaderboard' | 'settings'

const TITLES: Record<Exclude<Screen, 'menu' | 'setup'>, string> = {
  game: 'Partie',
  tutorial: 'Apprendre à jouer',
  leaderboard: "Tableau d'honneur",
  settings: 'Paramètres',
}

function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  // Kept for the game screen, which will use it to start the game.
  const [, setSettings] = useState<GameSettings | null>(null)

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
        onBack={() => setScreen('menu')}
      />
    )
  }

  return <ComingSoon title={TITLES[screen]} onBack={() => setScreen('menu')} />
}

export default App