import { describe, expect, it } from 'vitest'
import { Board } from './Board'

describe('Board', () => {
    it('starts with 12 men on each side', () => {
        const board = Board.initial()
        expect(board.count('dark')).toEqual({ men: 12, kings: 0 })
        expect(board.count('light')).toEqual({ men: 12, kings: 0 })
    })

    it('places every piece on a dark square', () => {
        const board = Board.initial()
        const positions = [...board.positionsOf('dark'), ...board.positionsOf('light')]
        for (const pos of positions) {
            expect(Board.isPlayable(pos)).toBe(true)
        }
    })

    it('puts the light pieces at the top and the dark pieces at the bottom', () => {
        const board = Board.initial()
        expect(board.get({ row: 0, col: 1 })).toEqual({ color: 'light', king: false })
        expect(board.get({ row: 7, col: 0 })).toEqual({ color: 'dark', king: false })
        expect(board.get({ row: 4, col: 1 })).toBeNull()
    })

    it('returns a new board when a square changes', () => {
        const board = Board.initial()
        const changed = board.set({ row: 4, col: 1 }, { color: 'dark', king: true })
        expect(changed.get({ row: 4, col: 1 })).toEqual({ color: 'dark', king: true })
        expect(board.get({ row: 4, col: 1 })).toBeNull()
    })

    it('builds a board from a layout and gives the same layout back', () => {
        const layout = [
            '.L......',
            '........',
            '...l....',
            '........',
            '.....d..',
            '........',
            '.D......',
            '........',
        ]
        expect(Board.fromLayout(layout).toLayout()).toEqual(layout)
    })

    it('refuses a piece on a light square', () => {
        const layout = ['d.......', '........', '........', '........', '........', '........', '........', '........']
        expect(() => Board.fromLayout(layout)).toThrow()
    })

    it('returns null outside the board', () => {
        expect(Board.initial().get({ row: -1, col: 3 })).toBeNull()
    })
})