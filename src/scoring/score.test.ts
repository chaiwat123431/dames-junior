import { describe, expect, it } from 'vitest'
import { type GameResult, computeScore, computeStars } from './score'

const cleanWin: GameResult = { won: true, hintsUsed: 0, undosUsed: 0, piecesLeft: 8, level: 2, moves: 30 }

describe('computeStars', () => {
  it('gives no star for a loss', () => {
    expect(computeStars({ ...cleanWin, won: false })).toBe(0)
  })

  it('gives three stars for a clean win with six pieces or more', () => {
    expect(computeStars(cleanWin)).toBe(3)
    expect(computeStars({ ...cleanWin, piecesLeft: 6 })).toBe(3)
  })

  it('removes the second star when a hint was used', () => {
    expect(computeStars({ ...cleanWin, hintsUsed: 1 })).toBe(2)
  })

  it('removes the second star when a move was undone', () => {
    expect(computeStars({ ...cleanWin, undosUsed: 1 })).toBe(2)
  })

  it('removes the third star with fewer than six pieces left', () => {
    expect(computeStars({ ...cleanWin, piecesLeft: 5 })).toBe(2)
  })

  it('gives one star for a win with hints and few pieces left', () => {
    expect(computeStars({ ...cleanWin, hintsUsed: 3, piecesLeft: 1 })).toBe(1)
  })
})

describe('computeScore', () => {
  it('multiplies the stars by the level', () => {
    expect(computeScore(3, 3)).toBe(9)
    expect(computeScore(2, 1)).toBe(2)
    expect(computeScore(0, 3)).toBe(0)
  })
})