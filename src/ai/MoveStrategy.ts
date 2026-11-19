import type { GameState } from '../engine/GameState'
import type { Move } from '../engine/types'

/**
 * Strategy pattern: every way the computer can choose a move implements this
 * interface. The rest of the game only knows MoveStrategy, so the opponent can
 * be changed (easy, medium, hard, or a learned one later) without changing the game.
 */
export interface MoveStrategy {
    /** Returns the chosen move, or null when the game is over. */
    chooseMove(state: GameState): Move | null
}

/** Returns a number between 0 (included) and 1 (excluded), like Math.random. */
export type RandomSource = () => number

export function pickOne<T>(items: readonly T[], random: RandomSource): T {
    const index = Math.min(items.length - 1, Math.floor(random() * items.length))
    return items[index]
}