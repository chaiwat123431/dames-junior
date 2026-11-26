import { describe, expect, it } from 'vitest'
import { parseNewScore } from './validation'

const valid = { name: 'Léa', stars: 3, level: 2, moves: 27 }

describe('parseNewScore', () => {
  it('accepts a valid score and cleans the name', () => {
    expect(parseNewScore({ ...valid, name: '  Léa   Marie ' })).toEqual({
      ok: true,
      score: { name: 'Léa Marie', stars: 3, level: 2, moves: 27 },
    })
  })

  it('refuses something that is not an object', () => {
    expect(parseNewScore(null).ok).toBe(false)
    expect(parseNewScore('hello').ok).toBe(false)
  })

  it('refuses a name with forbidden characters or too long', () => {
    expect(parseNewScore({ ...valid, name: '<script>' })).toEqual({ ok: false, error: 'Invalid name' })
    expect(parseNewScore({ ...valid, name: "'; DROP TABLE scores; --" }).ok).toBe(false)
    expect(parseNewScore({ ...valid, name: 'A'.repeat(13) }).ok).toBe(false)
    expect(parseNewScore({ ...valid, name: 42 }).ok).toBe(false)
  })

  it('refuses stars outside 1 to 3 (a lost game has no place in the leaderboard)', () => {
    expect(parseNewScore({ ...valid, stars: 0 })).toEqual({ ok: false, error: 'Invalid stars' })
    expect(parseNewScore({ ...valid, stars: 4 }).ok).toBe(false)
    expect(parseNewScore({ ...valid, stars: 2.5 }).ok).toBe(false)
  })

  it('refuses a level outside 1 to 3', () => {
    expect(parseNewScore({ ...valid, level: 9 })).toEqual({ ok: false, error: 'Invalid level' })
    expect(parseNewScore({ ...valid, level: '2' }).ok).toBe(false)
  })

  it('refuses an impossible number of moves', () => {
    expect(parseNewScore({ ...valid, moves: 0 })).toEqual({ ok: false, error: 'Invalid moves' })
    expect(parseNewScore({ ...valid, moves: 501 }).ok).toBe(false)
  })
})