import { useState } from 'react'
import { DIFFICULTIES, type Difficulty, opponentFactoryFor } from '../ai/OpponentFactory'
import { Button } from '../components/Button'
import { ChoiceButton } from '../components/ChoiceButton'
import { NameInput } from '../components/NameInput'
import { type GameMode, type GameSettings, createGameSettings, validatePlayerName } from '../game/GameSettings'

interface GameSetupProps {
    onStart: (settings: GameSettings) => void
    onBack: () => void
}

export function GameSetup({ onStart, onBack }: GameSetupProps) {
    const [mode, setMode] = useState<GameMode>('solo')
    const [difficulty, setDifficulty] = useState<Difficulty>('facile')
    const [firstName, setFirstName] = useState('')
    const [secondName, setSecondName] = useState('')
    const [triedToStart, setTriedToStart] = useState(false)

    const firstError = validatePlayerName(firstName)
    const secondError = mode === 'duo' ? validatePlayerName(secondName) : null
    const canStart = firstError === null && secondError === null

    function handleStart() {
        setTriedToStart(true)
        if (canStart) onStart(createGameSettings(mode, difficulty, [firstName, secondName]))
    }

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-amber-50 px-4 py-8">
            <h1 className="text-center text-4xl font-bold text-emerald-800">Configuration de la partie</h1>

            <div className="flex w-full max-w-md flex-col gap-6 rounded-2xl bg-white p-6 shadow">
                <section className="flex flex-col gap-2">
                    <h2 className="font-semibold text-stone-700">Mode de jeu</h2>
                    <div className="flex gap-3">
                        <ChoiceButton selected={mode === 'solo'} onClick={() => setMode('solo')}>
                            Un joueur
                        </ChoiceButton>
                        <ChoiceButton selected={mode === 'duo'} onClick={() => setMode('duo')}>
                            Deux joueurs
                        </ChoiceButton>
                    </div>
                </section>

                {mode === 'solo' && (
                    <section className="flex flex-col gap-2">
                        <h2 className="font-semibold text-stone-700">Niveau de l'ordinateur</h2>
                        <div className="flex gap-3">
                            {DIFFICULTIES.map((level) => (
                                <ChoiceButton key={level} selected={difficulty === level} onClick={() => setDifficulty(level)}>
                                    {opponentFactoryFor(level).label}
                                </ChoiceButton>
                            ))}
                        </div>
                    </section>
                )}

                <NameInput
                    id="first-player"
                    label={mode === 'solo' ? 'Ton nom' : 'Joueur 1 (pions foncés)'}
                    value={firstName}
                    error={triedToStart ? firstError : null}
                    onChange={setFirstName}
                />
                {mode === 'duo' && (
                    <NameInput
                        id="second-player"
                        label="Joueur 2 (pions pâles)"
                        value={secondName}
                        error={triedToStart ? secondError : null}
                        onChange={setSecondName}
                    />
                )}
            </div>

            <div className="flex w-full max-w-xs flex-col gap-3">
                <Button variant="primary" onClick={handleStart}>
                    Lancer la partie
                </Button>
                <Button onClick={onBack}>Retour au menu</Button>
            </div>
        </main>
    )
}