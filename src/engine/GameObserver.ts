import type { GameState } from './GameState'
import type { Move } from './types'

export type GameEvent =
    | { readonly type: 'moved'; readonly move: Move; readonly state: GameState }
    | { readonly type: 'undone'; readonly state: GameState }
    | { readonly type: 'over'; readonly state: GameState }

/**
 * Observer pattern: any object that wants to know when the game changes
 * (the game screen, the sound effects, the score...) implements this interface
 * and attaches itself to the Game.
 */
export interface GameObserver {
    update(event: GameEvent): void
}