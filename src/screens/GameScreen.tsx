import { useEffect, useState } from 'react'
import { BoardView } from '../components/BoardView'
import { Button } from '../components/Button'
import type { GameObserver } from '../engine/GameObserver'
import { type Move, type Position, destination } from '../engine/types'
import { GameController } from '../game/GameController'
import type { GameOutcome } from '../game/GameOutcome'
import type { GameSettings } from '../game/GameSettings'
import { COLOR_LABEL, clickSquare, mustCapture, piecesLeft, playerName, turnMessage } from '../game/GameView'
import type { Preferences } from '../settings/Preferences'
import { type SoundPlayer, soundForEnd, soundForMove } from '../settings/sounds'

interface GameScreenProps {
    settings: GameSettings
    preferences: Preferences
    sounds: SoundPlayer
    onFinish: (outcome: GameOutcome) => void
    onBack: () => void
}

/** Pause before the computer plays, so the child can see their own move. */
const COMPUTER_DELAY_MS = 600
/** Pause before the end screen, so the last move stays visible. */
const END_DELAY_MS = 1500

export function GameScreen({ settings, preferences, sounds, onFinish, onBack }: GameScreenProps) {
    // One controller per game: it is created once, when the screen appears.
    const [controller] = useState(() => new GameController(settings))
    const [, setVersion] = useState(0)
    const [selected, setSelected] = useState<Position | null>(null)
    const [hint, setHint] = useState<Move | null>(null)
    const [lastMove, setLastMove] = useState<Move | null>(null)
    const [confirmResign, setConfirmResign] = useState(false)

    // Observer pattern: the screen is told about every change of the game and draws itself again.
    useEffect(() => {
        const observer: GameObserver = {
            update(event) {
                if (event.type === 'moved') {
                    setLastMove(event.move)
                    sounds.play(soundForMove(event.move))
                }
                if (event.type === 'undone') setLastMove(null)
                setVersion((version) => version + 1)
            },
        }
        controller.attach(observer)
        return () => controller.detach(observer)
    }, [controller, sounds])

    const state = controller.state
    const turn = controller.turn

    // The computer plays by itself after a short pause.
    useEffect(() => {
        if (turn !== 'computerTurn') return
        const timer = setTimeout(() => controller.playComputer(), COMPUTER_DELAY_MS)
        return () => clearTimeout(timer)
    }, [controller, state, turn])

    // At the end of the game, the end screen is shown after a short pause.
    useEffect(() => {
        if (turn !== 'gameOver') return
        const outcome = controller.outcome()
        if (!outcome) return
        sounds.play(soundForEnd(outcome))
        const timer = setTimeout(() => onFinish(outcome), END_DELAY_MS)
        return () => clearTimeout(timer)
    }, [controller, turn, onFinish, sounds])

    function handleSquareClick(position: Position) {
        const result = clickSquare(controller, selected, position)
        if (result.kind === 'ignore') return
        if (result.kind === 'select') {
            setSelected(result.position)
            return
        }
        setSelected(null)
        if (result.kind === 'play') {
            setHint(null)
            setConfirmResign(false)
            controller.playHuman(result.move)
        }
    }

    function handleHint() {
        const move = controller.requestHint()
        setHint(move)
        setSelected(move ? move.from : null)
    }

    function handleUndo() {
        controller.undoLastTurn()
        setSelected(null)
        setHint(null)
    }

    function handleResign() {
        // A first click asks for a confirmation, so a child does not give up by mistake.
        if (!confirmResign) {
            setConfirmResign(true)
            return
        }
        controller.resign()
    }

    const targets = selected ? controller.movesFrom(selected).map(destination) : []
    const solo = settings.mode === 'solo'

    return (
        <main className="flex min-h-screen flex-col items-center gap-4 bg-amber-50 px-4 py-6">
            <header className="flex w-full max-w-[min(92vw,520px)] justify-between gap-4 text-sm sm:text-base">
                <PlayerCard
                    name={playerName(settings, 'light')}
                    label={COLOR_LABEL.light}
                    pieces={piecesLeft(state.board, 'light')}
                    active={state.turn === 'light' && turn !== 'gameOver'}
                />
                <PlayerCard
                    name={playerName(settings, 'dark')}
                    label={COLOR_LABEL.dark}
                    pieces={piecesLeft(state.board, 'dark')}
                    active={state.turn === 'dark' && turn !== 'gameOver'}
                />
            </header>

            <p className="text-center text-xl font-semibold text-emerald-800" aria-live="polite">
                {turnMessage(controller)}
            </p>
            {mustCapture(controller) && (
                <p className="rounded-full bg-yellow-100 px-4 py-1 text-center font-medium text-amber-900">
                    Tu dois prendre une pièce !
                </p>
            )}

            <BoardView
                board={state.board}
                selected={selected}
                movable={controller.movablePieces()}
                targets={targets}
                hint={hint}
                lastMove={lastMove}
                showTargets={preferences.showMoves}
                theme={preferences.theme}
                onSquareClick={handleSquareClick}
            />

            <nav className="grid w-full max-w-[min(92vw,520px)] grid-cols-2 gap-3" aria-label="Actions de la partie">
                {solo && (
                    <>
                        <Button onClick={handleHint} disabled={!controller.canRequestHint() || hint !== null}>
                            Indice
                        </Button>
                        <Button onClick={handleUndo} disabled={!controller.canUndo()}>
                            Annuler
                        </Button>
                    </>
                )}
                <Button onClick={handleResign} disabled={turn !== 'humanTurn'}>
                    {confirmResign ? 'Sûr ? Abandonner' : 'Abandonner'}
                </Button>
                <Button onClick={onBack}>Quitter</Button>
            </nav>
        </main>
    )
}

interface PlayerCardProps {
    name: string
    label: string
    pieces: number
    active: boolean
}

function PlayerCard({ name, label, pieces, active }: PlayerCardProps) {
    return (
        <div
            className={`flex-1 rounded-xl border-2 bg-white px-3 py-2 ${active ? 'border-emerald-600 shadow' : 'border-transparent'}`}
        >
            <p className="font-semibold text-stone-800">{name}</p>
            <p className="text-stone-500">
                {label} : {pieces}
            </p>
        </div>
    )
}