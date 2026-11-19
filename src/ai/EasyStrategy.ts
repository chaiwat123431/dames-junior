import type { GameState } from '../engine/GameState'
import type { Move } from '../engine/types'
import type { MoveStrategy, RandomSource } from './MoveStrategy'
import { RandomStrategy } from './RandomStrategy'

/**
 * Easy level for young children: most of the time it plays like `smart`,
 * but sometimes it plays a random move, so it makes mistakes a child can use.
 */
export class EasyStrategy implements MoveStrategy {
    private readonly smart: MoveStrategy
    private readonly randomMoves: RandomStrategy
    private readonly mistakeChance: number
    private readonly random: RandomSource

    constructor(smart: MoveStrategy, mistakeChance: number, random: RandomSource = Math.random) {
        this.smart = smart
        this.mistakeChance = mistakeChance
        this.random = random
        this.randomMoves = new RandomStrategy(random)
    }

    chooseMove(state: GameState): Move | null {
        if (this.random() < this.mistakeChance) return this.randomMoves.chooseMove(state)
        return this.smart.chooseMove(state)
    }
}