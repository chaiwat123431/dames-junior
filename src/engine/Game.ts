import type { GameEvent, GameObserver } from './GameObserver'
import { type GameState, createGameState, playMove } from './GameState'
import type { Move } from './types'

/**
 * A game in progress. It keeps the current state and the previous states,
 * so the last move can be undone. It is the subject of the Observer pattern:
 * observers are notified after every move, every undo and at the end of the game.
 */
export class Game {
    private current: GameState
    private readonly history: GameState[] = []
    private readonly observers = new Set<GameObserver>()

    constructor(initial: GameState = createGameState()) {
        this.current = initial
    }

    get state(): GameState {
        return this.current
    }

    canUndo(): boolean {
        return this.history.length > 0
    }

    attach(observer: GameObserver): void {
        this.observers.add(observer)
    }

    detach(observer: GameObserver): void {
        this.observers.delete(observer)
    }

    play(move: Move): GameState {
        const next = playMove(this.current, move)
        this.history.push(this.current)
        this.current = next

        this.notify({ type: 'moved', move, state: next })
        if (next.status.kind !== 'playing') {
            this.notify({ type: 'over', state: next })
        }
        return next
    }

    undo(): GameState {
        const previous = this.history.pop()
        if (!previous) throw new Error('Nothing to undo')
        this.current = previous
        this.notify({ type: 'undone', state: previous })
        return previous
    }

    private notify(event: GameEvent): void {
        // Copy the set so an observer can detach itself while being notified.
        for (const observer of [...this.observers]) {
            observer.update(event)
        }
    }
}