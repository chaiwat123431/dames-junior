import { describe, expect, it } from 'vitest'
import type { MoveStrategy } from '../ai/MoveStrategy'
import { Board } from '../engine/Board'
import { type GameState, createGameState } from '../engine/GameState'
import { legalMoves } from '../engine/rules'
import { GameController } from './GameController'
import { createGameSettings } from './GameSettings'
import { clickSquare, mustCapture, piecesLeft, playerName, turnMessage } from './GameView'

/** Fake opponent for the tests: always plays the first legal move. */
class FirstMoveStrategy implements MoveStrategy {
    chooseMove(state: GameState) {
        return legalMoves(state.board, state.turn)[0] ?? null
    }
}

const solo = createGameSettings('solo', 'facile', ['Léa'])
const duo = createGameSettings('duo', 'facile', ['Léa', 'Noah'])

function soloController(board?: Board) {
    const initial = board ? createGameState(board) : undefined
    return new GameController(solo, { opponent: new FirstMoveStrategy(), hint: new FirstMoveStrategy(), initial })
}

/** Dark must capture: the piece on (4,3) can jump over (3,2). */
const captureBoard = Board.fromLayout([
    '........',
    '........',
    '........',
    '..l.....',
    '...d....',
    '........',
    '.d......',
    '........',
])

describe('clickSquare', () => {
    it('selects a piece that can move', () => {
        const c = soloController()
        expect(clickSquare(c, null, { row: 5, col: 0 })).toEqual({ kind: 'select', position: { row: 5, col: 0 } })
    })

    it('unselects the piece when it is clicked again', () => {
        const c = soloController()
        expect(clickSquare(c, { row: 5, col: 0 }, { row: 5, col: 0 })).toEqual({ kind: 'clear' })
    })

    it('plays the move when a reachable square is clicked', () => {
        const c = soloController()
        const result = clickSquare(c, { row: 5, col: 0 }, { row: 4, col: 1 })
        expect(result.kind).toBe('play')
    })

    it('clears the selection when the square cannot be reached', () => {
        const c = soloController()
        expect(clickSquare(c, { row: 5, col: 0 }, { row: 3, col: 2 })).toEqual({ kind: 'clear' })
    })

    it('does not select a piece that cannot move because a capture is compulsory', () => {
        const c = soloController(captureBoard)
        expect(clickSquare(c, null, { row: 6, col: 1 })).toEqual({ kind: 'clear' })
    })

    it('ignores clicks during the computer turn', () => {
        const c = soloController()
        c.playHuman(legalMoves(c.state.board, 'dark')[0])
        expect(clickSquare(c, null, { row: 2, col: 1 })).toEqual({ kind: 'ignore' })
    })
})

describe('texts of the game screen', () => {
    it('gives the name of the player of each color', () => {
        expect(playerName(duo, 'dark')).toBe('Léa')
        expect(playerName(duo, 'light')).toBe('Noah')
        expect(playerName(solo, 'light')).toBe('Ordinateur')
    })

    it('talks to the child in solo mode', () => {
        expect(turnMessage(soloController())).toBe('À toi de jouer, Léa !')
    })

    it('says when the computer is thinking', () => {
        const c = soloController()
        c.playHuman(legalMoves(c.state.board, 'dark')[0])
        expect(turnMessage(c)).toBe("L'ordinateur réfléchit…")
    })

    it('names the player and the color in two-player mode', () => {
        const c = new GameController(duo)
        c.playHuman(legalMoves(c.state.board, 'dark')[0])
        expect(turnMessage(c)).toBe('Au tour de Noah (pions blancs)')
    })

    it('says when the game is over', () => {
        const c = soloController()
        c.resign()
        expect(turnMessage(c)).toBe('Partie terminée !')
    })

    it('knows when a capture is compulsory', () => {
        expect(mustCapture(soloController(captureBoard))).toBe(true)
        expect(mustCapture(soloController())).toBe(false)
    })

    it('counts the pieces left of a color', () => {
        expect(piecesLeft(Board.initial(), 'dark')).toBe(12)
        expect(piecesLeft(captureBoard, 'light')).toBe(1)
    })
})