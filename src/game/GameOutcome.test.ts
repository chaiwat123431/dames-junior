import { describe, expect, it } from 'vitest'
import type { GameResult } from '../scoring/score'
import { type GameOutcome, describeOutcome, toNewScore, winnerName } from './GameOutcome'
import { createGameSettings } from './GameSettings'

const soloSettings = createGameSettings('solo', 'moyen', ['Léa'])
const duoSettings = createGameSettings('duo', 'facile', ['Léa', 'Noah'])
const win: GameResult = { won: true, hintsUsed: 0, undosUsed: 0, piecesLeft: 7, level: 2, moves: 24 }

describe('winnerName', () => {
  it('gives the first player for the dark pieces and the second for the light pieces', () => {
    expect(winnerName({ settings: duoSettings, status: { kind: 'won', winner: 'dark' }, result: null })).toBe('Léa')
    expect(winnerName({ settings: duoSettings, status: { kind: 'won', winner: 'light' }, result: null })).toBe('Noah')
  })

  it('gives null for a draw', () => {
    expect(winnerName({ settings: duoSettings, status: { kind: 'draw' }, result: null })).toBeNull()
  })
})

describe('describeOutcome', () => {
  it('congratulates the player who won', () => {
    const outcome: GameOutcome = { settings: soloSettings, status: { kind: 'won', winner: 'dark' }, result: win }
    expect(describeOutcome(outcome).title).toBe('Bravo Léa !')
  })

  it('encourages the child when the computer wins', () => {
    const outcome: GameOutcome = {
      settings: soloSettings,
      status: { kind: 'won', winner: 'light' },
      result: { ...win, won: false },
    }
    expect(describeOutcome(outcome).title).toBe("L'ordinateur gagne")
  })

  it('names the winner in a two-player game', () => {
    const outcome: GameOutcome = { settings: duoSettings, status: { kind: 'won', winner: 'light' }, result: null }
    expect(describeOutcome(outcome).title).toBe('Bravo Noah !')
  })

  it('announces a draw', () => {
    expect(describeOutcome({ settings: duoSettings, status: { kind: 'draw' }, result: null }).title).toBe('Partie nulle')
  })
})

describe('toNewScore', () => {
  it('gives a score for a won solo game', () => {
    const outcome: GameOutcome = { settings: soloSettings, status: { kind: 'won', winner: 'dark' }, result: win }
    expect(toNewScore(outcome, 3)).toEqual({ name: 'Léa', stars: 3, level: 2, moves: 24 })
  })

  it('gives no score for a lost solo game', () => {
    const outcome: GameOutcome = {
      settings: soloSettings,
      status: { kind: 'won', winner: 'light' },
      result: { ...win, won: false },
    }
    expect(toNewScore(outcome, 0)).toBeNull()
  })

  it('gives no score for a two-player game', () => {
    expect(toNewScore({ settings: duoSettings, status: { kind: 'won', winner: 'dark' }, result: null }, 0)).toBeNull()
  })
})