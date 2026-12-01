import { useState } from 'react'
import { BoardView } from '../components/BoardView'
import { Button } from '../components/Button'
import { applyMove } from '../engine/rules'
import type { Move, Position } from '../engine/types'
import type { BoardTheme } from '../settings/Preferences'

import {
    type ExerciseFeedback,
    checkMove,
    clickTutorialSquare,
    movablePieces,
    startBoard,
    targetsFrom,
} from '../tutorial/Exercise'
import { LESSONS } from '../tutorial/lessons'

interface TutorialProps {
    theme: BoardTheme
    onPlay: () => void
    onBack: () => void
}

export function Tutorial({ theme, onPlay, onBack }: TutorialProps) {
    const [index, setIndex] = useState(0)
    const [board, setBoard] = useState(() => startBoard(LESSONS[0].exercise))
    const [selected, setSelected] = useState<Position | null>(null)
    const [feedback, setFeedback] = useState<ExerciseFeedback | null>(null)
    const [lastMove, setLastMove] = useState<Move | null>(null)

    const lesson = LESSONS[index]
    const solved = feedback?.solved ?? false
    const isLast = index === LESSONS.length - 1

    /** Puts the board of a lesson back to its starting position. */
    function openLesson(next: number) {
        setIndex(next)
        setBoard(startBoard(LESSONS[next].exercise))
        setSelected(null)
        setFeedback(null)
        setLastMove(null)
    }

    function handleSquareClick(position: Position) {
        if (solved) return
        const result = clickTutorialSquare(board, selected, position)
        if (result.kind === 'select') {
            setSelected(result.position)
            return
        }
        setSelected(null)
        if (result.kind !== 'play') return

        const answer = checkMove(lesson.exercise, board, result.move)
        setFeedback(answer)
        // The move is shown only when it is the right one; otherwise the child tries again.
        if (answer.solved) {
            setBoard(applyMove(board, result.move))
            setLastMove(result.move)
        }
    }

    return (
        <main className="flex min-h-screen flex-col items-center gap-4 bg-amber-50 px-4 py-6">
            <header className="w-full max-w-[min(92vw,520px)] text-center">
                <h1 className="text-3xl font-bold text-emerald-800">Apprendre à jouer</h1>
                <p className="mt-1 text-stone-600">
                    Leçon {index + 1} sur {LESSONS.length}
                </p>
                <ol className="mt-2 flex justify-center gap-2" aria-hidden="true">
                    {LESSONS.map((item, position) => (
                        <li
                            key={item.title}
                            className={`h-3 w-3 rounded-full ${position <= index ? 'bg-emerald-600' : 'bg-stone-300'}`}
                        />
                    ))}
                </ol>
            </header>

            <section className="w-full max-w-[min(92vw,520px)] rounded-2xl bg-white p-4 shadow">
                <h2 className="text-xl font-semibold text-stone-800">{lesson.title}</h2>
                {lesson.explanation.map((sentence) => (
                    <p key={sentence} className="mt-2 text-stone-700">
                        {sentence}
                    </p>
                ))}
                <p className="mt-3 font-semibold text-emerald-800">{lesson.exercise.instruction}</p>
            </section>

            <BoardView
                board={board}
                selected={selected}
                movable={solved ? [] : movablePieces(board)}
                targets={selected ? targetsFrom(board, selected) : []}
                hint={null}
                lastMove={lastMove}
                // In the tutorial the possible moves are always shown: it is a lesson.
                showTargets
                theme={theme}
                onSquareClick={handleSquareClick}
            />

            {feedback && (
                <p
                    className={`rounded-full px-4 py-1 text-center font-medium ${feedback.solved ? 'bg-emerald-100 text-emerald-900' : 'bg-yellow-100 text-amber-900'
                        }`}
                    aria-live="polite"
                >
                    {feedback.message}
                </p>
            )}

            <nav className="grid w-full max-w-[min(92vw,520px)] grid-cols-2 gap-3" aria-label="Navigation du tutoriel">
                <Button onClick={() => openLesson(index - 1)} disabled={index === 0}>
                    Précédente
                </Button>
                {isLast ? (
                    <Button variant={solved ? 'primary' : 'secondary'} onClick={onPlay}>
                        Jouer une partie
                    </Button>
                ) : (
                    <Button variant={solved ? 'primary' : 'secondary'} onClick={() => openLesson(index + 1)}>
                        Suivante
                    </Button>
                )}
                <Button onClick={() => openLesson(index)}>Recommencer</Button>
                <Button onClick={onBack}>Menu</Button>
            </nav>
        </main>
    )
}