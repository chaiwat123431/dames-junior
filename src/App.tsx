import { useState } from 'react'
import { ComingSoon } from './screens/ComingSoon'
import { MainMenu } from './screens/MainMenu'

type Screen = 'menu' | 'setup' | 'tutorial' | 'leaderboard' | 'settings'

const TITLES: Record<Exclude<Screen, 'menu'>, string> = {
  setup: 'Configuration de la partie',
  tutorial: 'Apprendre à jouer',
  leaderboard: "Tableau d'honneur",
  settings: 'Paramètres',
}

function App() {
  const [screen, setScreen] = useState<Screen>('menu')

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

  return <ComingSoon title={TITLES[screen]} onBack={() => setScreen('menu')} />
}

export default App