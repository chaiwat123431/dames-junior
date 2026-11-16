import { describe, expect, it } from 'vitest'
import { Board } from './Board'
import { DRAW_AFTER_QUIET_MOVES, createGameState, playMove } from './GameState'
import { legalMoves } from './rules'

describe('GameState', () => {
    it('starts with dark to play', () => {
        const state = createGameState()
        expect(state.turn).toBe('dark')
        expect(state.moveCount).toBe(0)
        expect(state.status).toEqual({ kind: 'playing' })
    })

    it('gives the turn to the other player after a move', () => {
        const state = createGameState()
        const next = playMove(state, legalMoves(state.board, 'dark')[0])
        expect(next.turn).toBe('light')
        expect(next.moveCount).toBe(1)
    })

    it('does not change the previous state', () => {
        const state = createGameState()
        playMove(state, legalMoves(state.board, 'dark')[0])
        expect(state.turn).toBe('dark')
        expect(state.moveCount).toBe(0)
    })

    it('refuses an illegal move', () => {
        const state = createGameState()
        const jumpTwoSquares = { from: { row: 5, col: 0 }, path: [{ row: 3, col: 0 }], captured: [] }
        expect(() => playMove(state, jumpTwoSquares)).toThrow('Illegal move')
    })

    it('declares a win when the opponent has no pieces left', () => {
        const board = Board.fromLayout([
            '........',
            '........',
            '........',
            '..l.....',
            '...d....',
            '........',
            '........',
            '........',
        ])
        const next = playMove(createGameState(board), legalMoves(board, 'dark')[0])
        expect(next.status).toEqual({ kind: 'won', winner: 'dark' })
    })

    it('declares a win when the opponent cannot move', () => {
        // The light man on (0,1) is blocked and cannot capture.
        const board = Board.fromLayout([
            '.l......',
            'd.d.....',
            '...d....',
            '........',
            '........',
            '........',
            '........',
            '........',
        ])
        expect(createGameState(board, 'light').status).toEqual({ kind: 'won', winner: 'dark' })
    })

    it('refuses any move once the game is over', () => {
        const board = Board.fromLayout([
            '.l......',
            'd.d.....',
            '...d....',
            '........',
            '........',
            '........',
            '........',
            '........',
        ])
        const state = createGameState(board, 'light')
        const move = { from: { row: 0, col: 1 }, path: [{ row: 1, col: 0 }], captured: [] }
        expect(() => playMove(state, move)).toThrow('The game is over')
    })

    it('declares a draw after 40 quiet moves for each player', () => {
        const board = Board.fromLayout([
            '........',
            '..L.....',
            '........',
            '........',
            '........',
            '........',
            '.....D..',
            '........',
        ])
        let state = createGameState(board)
        // Both kings move back and forth: right, right, left, left, and so on.
        for (let i = 0; i < DRAW_AFTER_QUIET_MOVES; i++) {
            expect(state.status.kind).toBe('playing')
            const goRight = state.moveCount % 4 < 2
            const move = legalMoves(state.board, state.turn).find((m) =>
                goRight ? m.path[0].col > m.from.col : m.path[0].col < m.from.col,
            )!
            state = playMove(state, move)
        }
        expect(state.status).toEqual({ kind: 'draw' })
    })

    it('resets the quiet move counter after a capture', () => {
        const board = Board.fromLayout([
            '........',
            '........',
            '........',
            '..l.....',
            '...d....',
            '........',
            '.......l',
            '........',
        ])
        const state = { ...createGameState(board), quietMoves: 50 }
        expect(playMove(state, legalMoves(board, 'dark')[0]).quietMoves).toBe(0)
    })
})