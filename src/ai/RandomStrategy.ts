import type { GameState } from '../engine/GameState'
import { legalMoves } from '../engine/rules'
import type { Move } from '../engine/types'
import { type MoveStrategy, type RandomSource, pickOne } from './MoveStrategy'

/** Plays any legal move. */
export class RandomStrategy implements MoveStrategy {
    private readonly random: RandomSource

    constructor(random: RandomSource = Math.random) {
        this.random = random
    }

    chooseMove(state: GameState): Move | null {
        if (state.status.kind !== 'playing') return null
        const moves = legalMoves(state.board, state.turn)
        return moves.length > 0 ? pickOne(moves, this.random) : null
    }
}