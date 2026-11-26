import { describe, expect, it } from 'vitest'
import { Board } from '../engine/Board'
import { legalMoves } from '../engine/rules'
import { checkMove, clickTutorialSquare, findMove, isSolved, movablePieces, startBoard, targetsFrom } from './Exercise'
import { LESSONS } from './lessons'

const [moveLesson, captureLesson, multipleLesson, crownLesson] = LESSONS.map((lesson) => lesson.exercise)

describe('lessons', () => {
    it('has four lessons with a valid starting position', () => {
        expect(LESSONS).toHaveLength(4)
        for (const lesson of LESSONS) {
            expect(() => startBoard(lesson.exercise)).not.toThrow()
            expect(legalMoves(startBoard(lesson.exercise), 'dark').length).toBeGreaterThan(0)
        }
    })

    it('can be solved, every one of them', () => {
        for (const lesson of LESSONS) {
            const board = startBoard(lesson.exercise)
            const solvable = legalMoves(board, 'dark').some((move) => isSolved(lesson.exercise, board, move))
            expect(solvable).toBe(true)
        }
    })
})

describe('exercise moves', () => {
    it('accepts any move in the first lesson', () => {
        const board = startBoard(moveLesson)
        const move = findMove(board, { row: 5, col: 2 }, { row: 4, col: 1 })!
        expect(checkMove(moveLesson, board, move)).toEqual({ solved: true, message: moveLesson.success })
    })

    it('shows the capture is compulsory: only the piece that can capture may move', () => {
        const board = startBoard(captureLesson)
        expect(movablePieces(board)).toEqual([{ row: 5, col: 2 }])
        expect(targetsFrom(board, { row: 5, col: 2 })).toEqual([{ row: 3, col: 4 }])
    })

    it('refuses a single capture when two pieces must be taken', () => {
        const board = startBoard(multipleLesson)
        const single = findMove(board, { row: 6, col: 5 }, { row: 4, col: 7 })!
        expect(checkMove(multipleLesson, board, single)).toEqual({ solved: false, message: multipleLesson.retry })
    })

    it('accepts the double capture', () => {
        const board = startBoard(multipleLesson)
        const double = findMove(board, { row: 6, col: 1 }, { row: 2, col: 5 })!
        expect(double.captured).toHaveLength(2)
        expect(checkMove(multipleLesson, board, double).solved).toBe(true)
    })

    it('is solved when the piece becomes a king', () => {
        const board = startBoard(crownLesson)
        const move = findMove(board, { row: 1, col: 2 }, { row: 0, col: 3 })!
        expect(isSolved(crownLesson, board, move)).toBe(true)
    })
})

describe('clickTutorialSquare', () => {
    const board = startBoard(moveLesson)

    it('selects the piece of the child', () => {
        expect(clickTutorialSquare(board, null, { row: 5, col: 2 })).toEqual({ kind: 'select', position: { row: 5, col: 2 } })
    })

    it('plays the move when a reachable square is clicked', () => {
        expect(clickTutorialSquare(board, { row: 5, col: 2 }, { row: 4, col: 3 }).kind).toBe('play')
    })

    it('clears the selection on any other square', () => {
        expect(clickTutorialSquare(board, { row: 5, col: 2 }, { row: 3, col: 2 })).toEqual({ kind: 'clear' })
        expect(clickTutorialSquare(Board.initial(), null, { row: 2, col: 1 })).toEqual({ kind: 'clear' })
    })
})