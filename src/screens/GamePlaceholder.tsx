import { Button } from '../components/Button'
import type { GameOutcome } from '../game/GameOutcome'
import type { GameSettings } from '../game/GameSettings'

interface GamePlaceholderProps {
    settings: GameSettings
    onFinish: (outcome: GameOutcome) => void
    onBack: () => void
}

/**
 * Temporary screen until the real game screen exists (task 4).
 * It lets us check the end screen by simulating the end of a game.
 */
export function GamePlaceholder({ settings, onFinish, onBack }: GamePlaceholderProps) {
    const level = settings.difficulty === 'facile' ? 1 : settings.difficulty === 'moyen' ? 2 : 3
    const solo = settings.mode === 'solo'

    function finish(winner: 'dark' | 'light' | 'draw', piecesLeft: number, hintsUsed: number) {
        onFinish({
            settings,
            status: winner === 'draw' ? { kind: 'draw' } : { kind: 'won', winner },
            result: solo ? { won: winner === 'dark', hintsUsed, undosUsed: 0, piecesLeft, level, moves: 27 } : null,
        })
    }

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-amber-50 px-4">
            <h1 className="text-3xl font-bold text-emerald-800">Partie (écran temporaire)</h1>
            <p className="text-stone-600">
                {settings.playerNames[0]} contre {settings.playerNames[1]}
            </p>
            <div className="flex w-full max-w-xs flex-col gap-3">
                <Button onClick={() => finish('dark', 8, 0)}>Simuler : {settings.playerNames[0]} gagne (3 étoiles)</Button>
                <Button onClick={() => finish('dark', 3, 1)}>Simuler : {settings.playerNames[0]} gagne (1 étoile)</Button>
                <Button onClick={() => finish('light', 0, 0)}>Simuler : {settings.playerNames[1]} gagne</Button>
                <Button onClick={() => finish('draw', 4, 0)}>Simuler : partie nulle</Button>
                <Button onClick={onBack}>Retour au menu</Button>
            </div>
        </main>
    )
}