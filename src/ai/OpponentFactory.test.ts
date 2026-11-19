import { describe, expect, it } from 'vitest'
import { createGameState, playMove } from '../engine/GameState'
import { EasyStrategy } from './EasyStrategy'
import { MinimaxStrategy } from './MinimaxStrategy'
import {
    DIFFICULTIES,
    EasyOpponentFactory,
    HardOpponentFactory,
    MediumOpponentFactory,
    createHintStrategy,
    opponentFactoryFor,
} from './OpponentFactory'

describe('opponent factories', () => {
    it('chooses the right factory for each difficulty', () => {
        expect(opponentFactoryFor('facile')).toBeInstanceOf(EasyOpponentFactory)
        expect(opponentFactoryFor('moyen')).toBeInstanceOf(MediumOpponentFactory)
        expect(opponentFactoryFor('difficile')).toBeInstanceOf(HardOpponentFactory)
    })

    it('gives levels 1, 2 and 3', () => {
        expect(DIFFICULTIES.map((d) => opponentFactoryFor(d).level)).toEqual([1, 2, 3])
    })

    it('creates an easy opponent that sometimes makes mistakes', () => {
        expect(new EasyOpponentFactory().createOpponent()).toBeInstanceOf(EasyStrategy)
    })

    it('creates minimax opponents for the medium and hard levels', () => {
        expect(new MediumOpponentFactory().createOpponent()).toBeInstanceOf(MinimaxStrategy)
        expect(new HardOpponentFactory().createOpponent()).toBeInstanceOf(MinimaxStrategy)
    })

    it('every opponent plays a legal first move', () => {
        const state = createGameState()
        for (const difficulty of DIFFICULTIES) {
            const move = opponentFactoryFor(difficulty, () => 0.5).createOpponent().chooseMove(state)!
            expect(() => playMove(state, move)).not.toThrow()
        }
    })
})

describe('hints', () => {
    it('gives the same hint twice for the same position', () => {
        const state = createGameState()
        const hint = createHintStrategy()
        expect(hint.chooseMove(state)).toEqual(hint.chooseMove(state))
    })
})