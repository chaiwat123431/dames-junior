import { describe, expect, it } from 'vitest'
import { Board } from './Board'
import { Game } from './Game'
import type { GameEvent, GameObserver } from './GameObserver'
import { createGameState } from './GameState'
import { legalMoves } from './rules'

/** Fake observer used by the tests: it only remembers the events it received. */
class RecordingObserver implements GameObserver {
    readonly events: GameEvent['type'][] = []

    update(event: GameEvent): void {
        this.events.push(event.type)
    }
}

function firstMove(game: Game) {
    return legalMoves(game.state.board, game.state.turn)[0]
}

describe('Game', () => {
    it('plays a move and changes the turn', () => {
        const game = new Game()
        game.play(firstMove(game))
        expect(game.state.turn).toBe('light')
    })

    it('undoes the last move', () => {
        const game = new Game()
        const before = game.state
        game.play(firstMove(game))
        expect(game.canUndo()).toBe(true)
        expect(game.undo()).toBe(before)
        expect(game.canUndo()).toBe(false)
    })

    it('undoes several moves in the right order', () => {
        const game = new Game()
        const start = game.state
        game.play(firstMove(game))
        const afterFirst = game.state
        game.play(firstMove(game))
        expect(game.undo()).toBe(afterFirst)
        expect(game.undo()).toBe(start)
    })

    it('throws when there is nothing to undo', () => {
        expect(() => new Game().undo()).toThrow('Nothing to undo')
    })

    it('does not record an illegal move in the history', () => {
        const game = new Game()
        const illegal = { from: { row: 5, col: 0 }, path: [{ row: 3, col: 0 }], captured: [] }
        expect(() => game.play(illegal)).toThrow()
        expect(game.canUndo()).toBe(false)
    })
})

describe('Game observers', () => {
    it('notifies an attached observer of moves and undos', () => {
        const game = new Game()
        const observer = new RecordingObserver()
        game.attach(observer)
        game.play(firstMove(game))
        game.undo()
        expect(observer.events).toEqual(['moved', 'undone'])
    })

    it('notifies every attached observer', () => {
        const game = new Game()
        const first = new RecordingObserver()
        const second = new RecordingObserver()
        game.attach(first)
        game.attach(second)
        game.play(firstMove(game))
        expect(first.events).toEqual(['moved'])
        expect(second.events).toEqual(['moved'])
    })

    it('stops notifying an observer after detach', () => {
        const game = new Game()
        const observer = new RecordingObserver()
        game.attach(observer)
        game.detach(observer)
        game.play(firstMove(game))
        expect(observer.events).toEqual([])
    })

    it('sends an "over" event when the game ends', () => {
        const board = Board.fromLayout([
            '........',
            '........',
            '........',
            '..l.....',
            '...d....',
            '........',
            '........',
            '........',
        ])
        const game = new Game(createGameState(board))
        const observer = new RecordingObserver()
        game.attach(observer)
        game.play(firstMove(game))
        expect(observer.events).toEqual(['moved', 'over'])
    })
})