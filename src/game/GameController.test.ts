import { describe, expect, it } from 'vitest'
import type { MoveStrategy } from '../ai/MoveStrategy'
import { RandomStrategy } from '../ai/RandomStrategy'
import { Board } from '../engine/Board'
import type { GameEvent, GameObserver } from '../engine/GameObserver'
import { type GameState, createGameState } from '../engine/GameState'
import { legalMoves } from '../engine/rules'
import { GameController } from './GameController'
import { createGameSettings } from './GameSettings'
import { InvalidActionError } from './TurnState'

/** Fake strategy for the tests: always plays the first legal move. */
class FirstMoveStrategy implements MoveStrategy {
  chooseMove(state: GameState) {
    return legalMoves(state.board, state.turn)[0] ?? null
  }
}

class RecordingObserver implements GameObserver {
  readonly events: GameEvent['type'][] = []
  update(event: GameEvent): void {
    this.events.push(event.type)
  }
}

const solo = createGameSettings('solo', 'difficile', ['Léa'])
const duo = createGameSettings('duo', 'facile', ['Léa', 'Noah'])
const fake = { opponent: new FirstMoveStrategy(), hint: new FirstMoveStrategy() }

function soloController(initial?: GameState) {
  return new GameController(solo, { ...fake, initial })
}

/** Dark can capture the last light piece and win in one move. */
const almostWon = Board.fromLayout([
  '........',
  '........',
  '........',
  '..l.....',
  '...d....',
  '........',
  '.d......',
  '........',
])

describe('GameController turn states (solo)', () => {
  it('starts with the human turn', () => {
    const c = soloController()
    expect(c.turn).toBe('humanTurn')
    expect(c.isHumanTurn()).toBe(true)
  })

  it('goes to the computer turn after the human plays, then back', () => {
    const c = soloController()
    c.playHuman(legalMoves(c.state.board, 'dark')[0])
    expect(c.turn).toBe('computerTurn')
    expect(c.playComputer()).not.toBeNull()
    expect(c.turn).toBe('humanTurn')
  })

  it('refuses a human move during the computer turn', () => {
    const c = soloController()
    c.playHuman(legalMoves(c.state.board, 'dark')[0])
    expect(() => c.playHuman(legalMoves(c.state.board, 'light')[0])).toThrow(InvalidActionError)
  })

  it('does nothing when the computer is asked to play during the human turn', () => {
    expect(soloController().playComputer()).toBeNull()
  })

  it('goes to the game over state when the game ends', () => {
    const c = soloController(createGameState(almostWon))
    c.playHuman(c.findMove({ row: 4, col: 3 }, { row: 2, col: 1 })!)
    expect(c.turn).toBe('gameOver')
    expect(c.isOver()).toBe(true)
    expect(() => c.playHuman(legalMoves(c.state.board, 'dark')[0])).toThrow(InvalidActionError)
  })
})

describe('GameController helpers for the board', () => {
  it('lists only the pieces that can move, following the capture rule', () => {
    const c = soloController(createGameState(almostWon))
    expect(c.movablePieces()).toEqual([{ row: 4, col: 3 }])
  })

  it('finds a move from a square to another, or null when it is not allowed', () => {
    const c = soloController(createGameState(almostWon))
    expect(c.findMove({ row: 4, col: 3 }, { row: 2, col: 1 })).not.toBeNull()
    expect(c.findMove({ row: 6, col: 1 }, { row: 5, col: 0 })).toBeNull()
  })

  it('gives no movable piece during the computer turn', () => {
    const c = soloController()
    c.playHuman(legalMoves(c.state.board, 'dark')[0])
    expect(c.movablePieces()).toEqual([])
  })
})

describe('GameController hints and undo', () => {
  it('gives a hint and counts it', () => {
    const c = soloController()
    expect(c.canRequestHint()).toBe(true)
    expect(c.requestHint()).not.toBeNull()
    expect(c.hintsUsed).toBe(1)
  })

  it('cannot undo before the first move', () => {
    expect(soloController().canUndo()).toBe(false)
  })

  it('undoes the computer answer and the human move together', () => {
    const c = soloController()
    const start = c.state
    c.playHuman(legalMoves(c.state.board, 'dark')[0])
    c.playComputer()
    c.undoLastTurn()
    expect(c.state).toBe(start)
    expect(c.turn).toBe('humanTurn')
    expect(c.undosUsed).toBe(1)
  })
})

describe('GameController resign and outcome', () => {
  it('gives no outcome while the game is being played', () => {
    expect(soloController().outcome()).toBeNull()
  })

  it('builds the outcome of a won solo game', () => {
    const c = soloController(createGameState(almostWon))
    c.playHuman(c.findMove({ row: 4, col: 3 }, { row: 2, col: 1 })!)
    expect(c.outcome()).toEqual({
      settings: solo,
      status: { kind: 'won', winner: 'dark' },
      result: { won: true, hintsUsed: 0, undosUsed: 0, piecesLeft: 2, level: 3, moves: 1 },
    })
  })

  it('makes the computer win when the child resigns', () => {
    const c = soloController()
    c.resign()
    expect(c.isOver()).toBe(true)
    expect(c.outcome()?.status).toEqual({ kind: 'won', winner: 'light' })
    expect(c.outcome()?.result?.won).toBe(false)
  })
})

describe('GameController observers', () => {
  it('tells the screens about moves, undos and the end of the game', () => {
    const c = soloController()
    const observer = new RecordingObserver()
    c.attach(observer)
    c.playHuman(legalMoves(c.state.board, 'dark')[0])
    c.playComputer()
    c.undoLastTurn()
    c.resign()
    expect(observer.events).toEqual(['moved', 'moved', 'undone', 'undone', 'over'])
  })
})

describe('GameController in two-player mode', () => {
  it('lets both players move, without hints or undo', () => {
    const c = new GameController(duo)
    c.playHuman(legalMoves(c.state.board, 'dark')[0])
    expect(c.turn).toBe('humanTurn')
    expect(c.canRequestHint()).toBe(false)
    expect(c.canUndo()).toBe(false)
    expect(c.playComputer()).toBeNull()
  })

  it('gives an outcome without stars at the end of the game', () => {
    const c = new GameController(duo)
    const random = new RandomStrategy(() => 0.42)
    let guard = 0
    while (!c.isOver() && guard++ < 500) c.playHuman(random.chooseMove(c.state)!)
    expect(c.isOver()).toBe(true)
    expect(c.outcome()?.result).toBeNull()
  })
})