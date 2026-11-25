import { useState } from 'react'
import { Button } from '../components/Button'
import { StarRating } from '../components/StarRating'
import { type GameOutcome, describeOutcome, toNewScore } from '../game/GameOutcome'
import { computeScore, computeStars } from '../scoring/score'
import type { ScoreService } from '../scoring/ScoreService'

interface GameOverProps {
    outcome: GameOutcome
    scoreService: ScoreService
    onReplay: () => void
    onLeaderboard: () => void
    onMenu: () => void
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error'

export function GameOver({ outcome, scoreService, onReplay, onLeaderboard, onMenu }: GameOverProps) {
    const [saveState, setSaveState] = useState<SaveState>('idle')

    const { title, message } = describeOutcome(outcome)
    const result = outcome.result
    const stars = result ? computeStars(result) : 0
    const newScore = toNewScore(outcome, stars)

    async function handleSave() {
        if (!newScore || saveState === 'saving' || saveState === 'saved') return
        setSaveState('saving')
        try {
            await scoreService.submit(newScore)
            setSaveState('saved')
        } catch {
            setSaveState('error')
        }
    }

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-amber-50 px-4 py-8">
            <header className="text-center">
                <h1 className="text-4xl font-bold text-emerald-800 sm:text-5xl">{title}</h1>
                <p className="mt-3 text-lg text-stone-600">{message}</p>
            </header>

            {result && (
                <section className="flex w-full max-w-sm flex-col gap-3 rounded-2xl bg-white p-6 text-center shadow">
                    <StarRating stars={stars} />
                    {result.won && (
                        <p className="text-2xl font-semibold text-stone-800">Pointage : {computeScore(stars, result.level)}</p>
                    )}
                              <p className="text-stone-600">Partie jouée en {result.moves} coup{result.moves > 1 ? 's' : ''}</p>

                    {newScore && (
                        <div className="mt-2">
                            <Button
                                variant="primary"
                                onClick={handleSave}
                                disabled={saveState === 'saving' || saveState === 'saved'}
                            >
                                {saveState === 'saved' ? 'Pointage enregistré ✓' : "Enregistrer au tableau d'honneur"}
                            </Button>
                            {saveState === 'error' && (
                                <p className="mt-2 text-sm text-red-700">Le pointage n'a pas pu être enregistré. Réessaie.</p>
                            )}
                        </div>
                    )}
                </section>
            )}

            <nav className="flex w-full max-w-xs flex-col gap-3" aria-label="Après la partie">
                <Button onClick={onReplay}>Rejouer</Button>
                <Button onClick={onLeaderboard}>Tableau d'honneur</Button>
                <Button onClick={onMenu}>Retour au menu</Button>
            </nav>
        </main>
    )
}