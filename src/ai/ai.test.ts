import { describe, expect, it } from 'vitest'
import { Board } from '../engine/Board'
import { createGameState, playMove } from '../engine/GameState'
import { legalMoves } from '../engine/rules'
import { destination } from '../engine/types'
import { EasyStrategy } from './EasyStrategy'
import { MaterialEvaluator } from './Evaluator'
import { MinimaxStrategy } from './MinimaxStrategy'
import type { MoveStrategy } from './MoveStrategy'
import { RandomStrategy } from './RandomStrategy'

const evaluator = new MaterialEvaluator()

/** Fake strategy used by the tests: always plays the move at a fixed index. */
class FixedStrategy implements MoveStrategy {
    private readonly index: number

    constructor(index: number) {
        this.index = index
    }

    chooseMove(state: ReturnType<typeof createGameState>) {
        return legalMoves(state.board, state.turn)[this.index]
    }
}

describe('MaterialEvaluator', () => {
    it('scores the starting position as even', () => {
        expect(evaluator.evaluate(Board.initial(), 'dark')).toBe(0)
    })

    it('gives a positive score to the player with more pieces', () => {
        const board = Board.fromLayout([
            '........',
            '........',
            '........',
            '..l.....',
            '...d....',
            '........',
            '.D......',
            '........',
        ])
        expect(evaluator.evaluate(board, 'dark')).toBeGreaterThan(0)
        expect(evaluator.evaluate(board, 'light')).toBeLessThan(0)
    })

    it('values a king more than a man', () => {
        const king = Board.fromLayout(['........', '........', '........', '....D...', '........', '........', '........', '........'])
        const man = Board.fromLayout(['........', '........', '........', '....d...', '........', '........', '........', '........'])
        expect(evaluator.evaluate(king, 'dark')).toBeGreaterThan(evaluator.evaluate(man, 'dark'))
    })
})

describe('MinimaxStrategy', () => {
    it('refuses a depth below 1', () => {
        expect(() => new MinimaxStrategy(evaluator, 0)).toThrow()
    })

    it('returns null when the game is over', () => {
        const board = Board.fromLayout(['........', '........', '........', '........', '...d....', '........', '........', '........'])
        expect(new MinimaxStrategy(evaluator, 3).chooseMove(createGameState(board, 'light'))).toBeNull()
    })

    it('takes the double capture that wins the game', () => {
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
        const move = new MinimaxStrategy(evaluator, 2).chooseMove(createGameState(board))!
        expect(move.captured).toHaveLength(2)
    })

    it('does not give away a piece', () => {
        // Moving to (4,5) would let the light man on (3,6) capture.
        const board = Board.fromLayout([
            '.l......',
            '........',
            '........',
            '......l.',
            '........',
            '....d...',
            '........',
            '........',
        ])
        const move = new MinimaxStrategy(evaluator, 2, () => 0).chooseMove(createGameState(board))!
        expect(destination(move)).toEqual({ row: 4, col: 3 })
    })

    it('beats a random player when it looks five moves ahead', () => {
        const smart = new MinimaxStrategy(evaluator, 5, () => 0)
        let seed = 1
        const random = new RandomStrategy(() => {
            seed = (seed * 16807) % 2147483647
            return seed / 2147483647
        })
        let state = createGameState()
        while (state.status.kind === 'playing') {
            const strategy = state.turn === 'dark' ? smart : random
            state = playMove(state, strategy.chooseMove(state)!)
        }
        expect(state.status).toEqual({ kind: 'won', winner: 'dark' })
    }, 20_000)
})

describe('RandomStrategy', () => {
    it('chooses the move given by the random source', () => {
        const state = createGameState()
        const moves = legalMoves(state.board, 'dark')
        expect(new RandomStrategy(() => 0).chooseMove(state)).toEqual(moves[0])
        expect(new RandomStrategy(() => 0.999).chooseMove(state)).toEqual(moves[moves.length - 1])
    })
})

describe('EasyStrategy', () => {
    it('plays like the smart strategy when the dice say no mistake', () => {
        const state = createGameState()
        const easy = new EasyStrategy(new FixedStrategy(3), 0.35, () => 0.9)
        expect(easy.chooseMove(state)).toEqual(legalMoves(state.board, 'dark')[3])
    })

    it('plays a random move when the dice say mistake', () => {
        const state = createGameState()
        const easy = new EasyStrategy(new FixedStrategy(3), 0.35, () => 0)
        expect(easy.chooseMove(state)).toEqual(legalMoves(state.board, 'dark')[0])
    })
})