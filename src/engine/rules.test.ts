import { describe, expect, it } from 'vitest'
import { Board } from './Board'
import { applyMove, legalMoves, legalMovesFrom } from './rules'
import { destination } from './types'

const at = (row: number, col: number) => ({ row, col })

describe('simple moves', () => {
    it('gives dark 7 moves at the start of the game', () => {
        expect(legalMoves(Board.initial(), 'dark')).toHaveLength(7)
    })

    it('moves a man one square diagonally forward only', () => {
        const board = Board.fromLayout([
            '........',
            '........',
            '........',
            '........',
            '...d....',
            '........',
            '........',
            '........',
        ])
        const targets = legalMovesFrom(board, 'dark', at(4, 3)).map(destination)
        expect(targets).toEqual([at(3, 2), at(3, 4)])
    })

    it('lets a king move backward', () => {
        const board = Board.fromLayout([
            '........',
            '........',
            '........',
            '........',
            '...D....',
            '........',
            '........',
            '........',
        ])
        expect(legalMovesFrom(board, 'dark', at(4, 3))).toHaveLength(4)
    })
})

describe('captures', () => {
    it('makes capturing compulsory', () => {
        const board = Board.fromLayout([
            '........',
            '........',
            '........',
            '..l.....',
            '...d....',
            '........',
            '.d......',
            '........',
        ])
        const moves = legalMoves(board, 'dark')
        expect(moves).toHaveLength(1)
        expect(moves[0].captured).toEqual([at(3, 2)])
        expect(destination(moves[0])).toEqual(at(2, 1))
    })

    it('does not let a man capture backward', () => {
        const board = Board.fromLayout([
            '........',
            '........',
            '........',
            '........',
            '...d....',
            '..l.....',
            '........',
            '........',
        ])
        expect(legalMoves(board, 'dark').every((m) => m.captured.length === 0)).toBe(true)
    })

    it('lets a king capture backward', () => {
        const board = Board.fromLayout([
            '........',
            '........',
            '........',
            '........',
            '...D....',
            '..l.....',
            '........',
            '........',
        ])
        const moves = legalMoves(board, 'dark')
        expect(moves).toHaveLength(1)
        expect(destination(moves[0])).toEqual(at(6, 1))
    })

    it('continues a multiple capture to the end', () => {
        const board = Board.fromLayout([
            '........',
            '........',
            '........',
            '..l.....',
            '........',
            '..l.....',
            '.d......',
            '........',
        ])
        const moves = legalMoves(board, 'dark')
        expect(moves).toHaveLength(1)
        expect(moves[0].path).toEqual([at(4, 3), at(2, 1)])
        expect(moves[0].captured).toEqual([at(5, 2), at(3, 2)])
    })

    it('lets the player choose between two capture sequences', () => {
        const board = Board.fromLayout([
            '........',
            '........',
            '........',
            '........',
            '.l.l....',
            '..d.....',
            '........',
            '........',
        ])
        expect(legalMoves(board, 'dark')).toHaveLength(2)
    })

    it('stops a capture when the man is crowned', () => {
        // After jumping to row 0 the new king could jump back over (1,4),
        // but crowning ends the turn.
        const board = Board.fromLayout([
            '........',
            '..l.l...',
            '.d......',
            '........',
            '........',
            '........',
            '........',
            '........',
        ])
        const moves = legalMoves(board, 'dark')
        expect(moves).toHaveLength(1)
        expect(moves[0].path).toEqual([at(0, 3)])
    })
})

describe('applyMove', () => {
    it('removes captured pieces and crowns a man on the last row', () => {
        const board = Board.fromLayout([
            '........',
            '..l.....',
            '...d....',
            '........',
            '........',
            '........',
            '........',
            '........',
        ])
        const [move] = legalMoves(board, 'dark')
        const after = applyMove(board, move)
        expect(after.get(at(0, 1))).toEqual({ color: 'dark', king: true })
        expect(after.get(at(1, 2))).toBeNull()
        expect(after.count('light')).toEqual({ men: 0, kings: 0 })
    })
})