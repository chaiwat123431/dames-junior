import { Button } from '../components/Button'

interface MainMenuProps {
  onPlay: () => void
  onTutorial: () => void
  onLeaderboard: () => void
  onSettings: () => void
}

export function MainMenu({ onPlay, onTutorial, onLeaderboard, onSettings }: MainMenuProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-10 bg-amber-50 px-4">
      <header className="text-center">
        <h1 className="text-5xl font-bold text-emerald-800 sm:text-6xl">Dames Junior</h1>
        <p className="mt-3 text-lg text-stone-600">Apprends à jouer aux dames et défie l'ordinateur !</p>
      </header>

      <nav className="flex w-full max-w-xs flex-col gap-4" aria-label="Menu principal">
        <Button variant="primary" onClick={onPlay}>
          Jouer
        </Button>
        <Button onClick={onTutorial}>Apprendre à jouer</Button>
        <Button onClick={onLeaderboard}>Tableau d'honneur</Button>
        <Button onClick={onSettings}>Paramètres</Button>
      </nav>
    </main>
  )
}