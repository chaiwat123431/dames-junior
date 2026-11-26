import { Board } from '../engine/Board'
import { legalMoves, legalMovesFrom, promotes } from '../engine/rules'
import { type Color, type Move, type Position, destination, samePosition } from '../engine/types'
import type { ClickResult } from '../game/GameView'

/** In the tutorial, the child always plays the dark pieces. */
export const TUTORIAL_COLOR: Color = 'dark'

/** What the child must do to succeed the exercise. */
export type ExerciseGoal =
    | { readonly kind: 'move' }
    | { readonly kind: 'capture'; readonly count: number }
    | { readonly kind: 'crown' }

export interface Exercise {
    readonly instruction: string
    /** Starting position, with the symbols of Board.fromLayout. */
    readonly layout: readonly string[]
    readonly goal: ExerciseGoal
    readonly success: string
    /** Message shown when the move is allowed but does not reach the goal. */
    readonly retry: string
}

export interface Lesson {
    readonly title: string
    readonly explanation: readonly string[]
    readonly exercise: Exercise
}

export interface ExerciseFeedback {
    readonly solved: boolean
    readonly message: string
}

export function startBoard(exercise: Exercise): Board {
    return Board.fromLayout(exercise.layout)
}

/** Squares of the pieces the child may move (the capture rule is applied). */
export function movablePieces(board: Board): Position[] {
    const pieces: Position[] = []
    for (const move of legalMoves(board, TUTORIAL_COLOR)) {
        if (!pieces.some((pos) => samePosition(pos, move.from))) pieces.push(move.from)
    }
    return pieces
}

/** Squares where the piece on `from` can go. */
export function targetsFrom(board: Board, from: Position): Position[] {
    return legalMovesFrom(board, TUTORIAL_COLOR, from).map(destination)
}

export function findMove(board: Board, from: Position, to: Position): Move | null {
    return legalMovesFrom(board, TUTORIAL_COLOR, from).find((move) => samePosition(destination(move), to)) ?? null
}

/** Same idea as clickSquare of the game screen, but without a GameController. */
export function clickTutorialSquare(board: Board, selected: Position | null, clicked: Position): ClickResult {
    if (movablePieces(board).some((pos) => samePosition(pos, clicked))) {
        if (selected && samePosition(selected, clicked)) return { kind: 'clear' }
        return { kind: 'select', position: clicked }
    }
    if (selected) {
        const move = findMove(board, selected, clicked)
        if (move) return { kind: 'play', move }
    }
    return { kind: 'clear' }
}

export function isSolved(exercise: Exercise, board: Board, move: Move): boolean {
    const goal = exercise.goal
    if (goal.kind === 'move') return true
    if (goal.kind === 'capture') return move.captured.length >= goal.count
    return promotes(board, move)
}

/** Checks the move of the child and gives the message to show. */
export function checkMove(exercise: Exercise, board: Board, move: Move): ExerciseFeedback {
    const solved = isSolved(exercise, board, move)
    return { solved, message: solved ? exercise.success : exercise.retry }
}