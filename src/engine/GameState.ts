import { Board } from './Board'
import { applyMove, legalMoves, promotes } from './rules'
import { type Color, type Move, isCapture, opponent, samePosition } from './types'

export type GameStatus =
    | { readonly kind: 'playing' }
    | { readonly kind: 'won'; readonly winner: Color }
    | { readonly kind: 'draw' }

/** Everything needed to describe the game at one moment. It never changes once created. */
export interface GameState {
    readonly board: Board
    readonly turn: Color
    /** Moves played in a row without a capture or a promotion (both players counted). */
    readonly quietMoves: number
    readonly moveCount: number
    readonly status: GameStatus
}

/** 40 moves for each player without a capture or a promotion ends the game in a draw. */
export const DRAW_AFTER_QUIET_MOVES = 80

export function computeStatus(board: Board, turn: Color, quietMoves: number): GameStatus {
    if (legalMoves(board, turn).length === 0) {
        return { kind: 'won', winner: opponent(turn) }
    }
    if (quietMoves >= DRAW_AFTER_QUIET_MOVES) {
        return { kind: 'draw' }
    }
    return { kind: 'playing' }
}

export function createGameState(board: Board = Board.initial(), turn: Color = 'dark'): GameState {
    return { board, turn, quietMoves: 0, moveCount: 0, status: computeStatus(board, turn, 0) }
}

function sameMove(a: Move, b: Move): boolean {
    if (!samePosition(a.from, b.from) || a.path.length !== b.path.length) return false
    return a.path.every((pos, i) => samePosition(pos, b.path[i]))
}

export function isLegal(state: GameState, move: Move): boolean {
    return legalMoves(state.board, state.turn).some((legal) => sameMove(legal, move))
}

/** Returns the state after `move`. Throws if the game is over or if the move is not allowed. */
export function playMove(state: GameState, move: Move): GameState {
    if (state.status.kind !== 'playing') throw new Error('The game is over')
    if (!isLegal(state, move)) throw new Error('Illegal move')

    const quiet = !isCapture(move) && !promotes(state.board, move)
    const board = applyMove(state.board, move)
    const turn = opponent(state.turn)
    const quietMoves = quiet ? state.quietMoves + 1 : 0

    return {
        board,
        turn,
        quietMoves,
        moveCount: state.moveCount + 1,
        status: computeStatus(board, turn, quietMoves),
    }
}