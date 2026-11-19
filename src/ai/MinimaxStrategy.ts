import { type GameState, playMove } from '../engine/GameState'
import { legalMoves } from '../engine/rules'
import type { Color, Move } from '../engine/types'
import type { Evaluator } from './Evaluator'
import { type MoveStrategy, type RandomSource, pickOne } from './MoveStrategy'

const WIN_SCORE = 1_000_000

/**
 * Looks `depth` moves ahead with the minimax algorithm: the computer picks the
 * move with the best score, assuming the opponent always answers with the move
 * that is worst for the computer. Alpha-beta pruning skips branches that cannot
 * change the result, which makes the search much faster.
 */
export class MinimaxStrategy implements MoveStrategy {
    private readonly evaluator: Evaluator
    private readonly depth: number
    private readonly random: RandomSource

    constructor(evaluator: Evaluator, depth: number, random: RandomSource = Math.random) {
        if (depth < 1) throw new Error('Depth must be at least 1')
        this.evaluator = evaluator
        this.depth = depth
        this.random = random
    }

    chooseMove(state: GameState): Move | null {
        if (state.status.kind !== 'playing') return null
        const me = state.turn

        let bestScore = -Infinity
        let bestMoves: Move[] = []
        for (const move of legalMoves(state.board, me)) {
            const score = this.minimax(playMove(state, move), this.depth - 1, -Infinity, Infinity, me)
            if (score > bestScore) {
                bestScore = score
                bestMoves = [move]
            } else if (score === bestScore) {
                bestMoves.push(move)
            }
        }
        // When several moves are equally good, choose one of them at random.
        return bestMoves.length > 0 ? pickOne(bestMoves, this.random) : null
    }

    private minimax(state: GameState, depth: number, alpha: number, beta: number, me: Color): number {
        const { status } = state
        if (status.kind === 'won') {
            // Adding the depth makes a quick win better than a slow one.
            return status.winner === me ? WIN_SCORE + depth : -WIN_SCORE - depth
        }
        if (status.kind === 'draw') return 0
        if (depth === 0) return this.evaluator.evaluate(state.board, me)

        const moves = legalMoves(state.board, state.turn)
        if (state.turn === me) {
            let best = -Infinity
            for (const move of moves) {
                best = Math.max(best, this.minimax(playMove(state, move), depth - 1, alpha, beta, me))
                alpha = Math.max(alpha, best)
                if (alpha >= beta) break
            }
            return best
        }

        let best = Infinity
        for (const move of moves) {
            best = Math.min(best, this.minimax(playMove(state, move), depth - 1, alpha, beta, me))
            beta = Math.min(beta, best)
            if (alpha >= beta) break
        }
        return best
    }
}