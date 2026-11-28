import { useEffect, useState } from 'react'
import { Button } from '../components/Button'
import { ChoiceButton } from '../components/ChoiceButton'
import {
    FILTER_OPTIONS,
    type LevelFilter,
    formatDate,
    levelName,
    levelOf,
    medal,
    rankEntries,
    starText,
} from '../leaderboard/LeaderboardView'
import type { ScoreEntry, ScoreService } from '../scoring/ScoreService'

interface LeaderboardProps {
    scoreService: ScoreService
    onPlay: () => void
    onBack: () => void
}

type LoadState = { kind: 'loading' } | { kind: 'ready'; entries: ScoreEntry[] } | { kind: 'error' }

/**
 * Shows the ten best scores. The screen only knows the ScoreService interface:
 * it works the same with the scores kept in memory or with the server.
 */
export function Leaderboard({ scoreService, onPlay, onBack }: LeaderboardProps) {
    const [filter, setFilter] = useState<LevelFilter>('all')
    const [load, setLoad] = useState<LoadState>({ kind: 'loading' })
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        // If the child changes tab before the answer arrives, the old answer is ignored.
        let current = true
        scoreService
            .top(levelOf(filter))
            .then((entries) => {
                if (current) setLoad({ kind: 'ready', entries })
            })
            .catch(() => {
                if (current) setLoad({ kind: 'error' })
            })
        return () => {
            current = false
        }
    }, [scoreService, filter, attempt])

    function chooseFilter(next: LevelFilter) {
        setFilter(next)
        setLoad({ kind: 'loading' })
    }

    function retry() {
        setLoad({ kind: 'loading' })
        setAttempt((count) => count + 1)
    }

    return (
        <main className="flex min-h-screen flex-col items-center gap-5 bg-amber-50 px-4 py-6">
            <header className="text-center">
                <h1 className="text-3xl font-bold text-emerald-800">🏆 Tableau d'honneur</h1>
                <p className="mt-1 text-stone-600">Les 10 meilleurs scores contre l'ordinateur</p>
            </header>

            <div className="flex w-full max-w-xl gap-2" role="group" aria-label="Niveau">
                {FILTER_OPTIONS.map((option) => (
                    <ChoiceButton key={option.value} selected={filter === option.value} onClick={() => chooseFilter(option.value)}>
                        {option.label}
                    </ChoiceButton>
                ))}
            </div>

            <section className="w-full max-w-xl rounded-2xl bg-white p-4 shadow" aria-live="polite">
                {load.kind === 'loading' && <p className="py-8 text-center text-stone-500">Chargement…</p>}

                {load.kind === 'error' && (
                    <div className="flex flex-col items-center gap-4 py-6 text-center">
                        <p className="text-stone-700">Impossible de charger le tableau d'honneur.</p>
                        <div className="w-full max-w-xs">
                            <Button onClick={retry}>Réessayer</Button>
                        </div>
                    </div>
                )}

                {load.kind === 'ready' && load.entries.length === 0 && (
                    <p className="py-8 text-center text-stone-600">
                        Aucun score pour l'instant. Gagne une partie contre l'ordinateur pour être le premier !
                    </p>
                )}

                {load.kind === 'ready' && load.entries.length > 0 && (
                    <table className="w-full text-left">
                        <thead className="text-sm text-stone-500">
                            <tr>
                                <th className="py-2 pr-2">Rang</th>
                                <th className="py-2 pr-2">Nom</th>
                                <th className="py-2 pr-2">Niveau</th>
                                <th className="py-2 pr-2">Étoiles</th>
                                <th className="py-2 pr-2 text-right">Points</th>
                                <th className="hidden py-2 pr-2 text-right sm:table-cell">Coups</th>
                                <th className="hidden py-2 text-right sm:table-cell">Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rankEntries(load.entries).map(({ rank, entry }, index) => (
                                <tr key={`${entry.date}-${index}`} className="border-t border-stone-100">
                                    <td className="py-2 pr-2 text-xl">{medal(rank)}</td>
                                    <td className="py-2 pr-2 font-semibold text-stone-800">{entry.name}</td>
                                    <td className="py-2 pr-2 text-stone-600">{levelName(entry.level)}</td>
                                    <td className="py-2 pr-2 text-amber-500" aria-label={`${entry.stars} étoiles sur 3`}>
                                        {starText(entry.stars)}
                                    </td>
                                    <td className="py-2 pr-2 text-right font-bold text-emerald-800">{entry.score}</td>
                                    <td className="hidden py-2 pr-2 text-right text-stone-600 sm:table-cell">{entry.moves}</td>
                                    <td className="hidden py-2 text-right text-sm text-stone-500 sm:table-cell">{formatDate(entry.date)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>

            <p className="max-w-xl text-center text-sm text-stone-500">
                Points = étoiles × niveau (Facile 1, Moyen 2, Difficile 3). À égalité, la partie gagnée en moins de coups passe devant.
            </p>

            <nav className="grid w-full max-w-xl grid-cols-2 gap-3" aria-label="Navigation">
                <Button variant="primary" onClick={onPlay}>
                    Jouer
                </Button>
                <Button onClick={onBack}>Menu</Button>
            </nav>
        </main>
    )
}