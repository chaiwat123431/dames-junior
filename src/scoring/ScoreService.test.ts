import { describe, expect, it } from 'vitest'
import type { Level } from './score'
import { InMemoryScoreService, LEADERBOARD_SIZE, type ScoreEntry, compareEntries } from './ScoreService'

const fixedDate = () => new Date('2026-11-19T12:00:00.000Z')

function entry(score: number, moves: number): ScoreEntry {
  return { name: 'Léa', stars: 1, level: 1, moves, score, date: '2026-11-19T12:00:00.000Z' }
}

describe('compareEntries', () => {
  it('puts the higher score first, then the game won in fewer moves', () => {
    const sorted = [entry(3, 40), entry(6, 50), entry(3, 20)].sort(compareEntries)
    expect(sorted.map((e) => [e.score, e.moves])).toEqual([
      [6, 50],
      [3, 20],
      [3, 40],
    ])
  })
})

describe('InMemoryScoreService', () => {
  it('computes the score and adds the date when a score is submitted', async () => {
    const service = new InMemoryScoreService(fixedDate)
    const saved = await service.submit({ name: 'Léa', stars: 3, level: 3, moves: 25 })
    expect(saved.score).toBe(9)
    expect(saved.date).toBe('2026-11-19T12:00:00.000Z')
  })

  it('returns the best scores first', async () => {
    const service = new InMemoryScoreService(fixedDate)
    await service.submit({ name: 'A', stars: 2, level: 1, moves: 30 })
    await service.submit({ name: 'B', stars: 3, level: 2, moves: 30 })
    await service.submit({ name: 'C', stars: 3, level: 3, moves: 30 })
    expect((await service.top()).map((e) => e.name)).toEqual(['C', 'B', 'A'])
  })

  it('keeps only the ten best scores', async () => {
    const service = new InMemoryScoreService(fixedDate)
    for (let i = 0; i < 15; i++) {
      await service.submit({ name: `P${i}`, stars: 1 + (i % 3), level: 1, moves: 20 + i })
    }
    expect(await service.top()).toHaveLength(LEADERBOARD_SIZE)
  })

  it('filters the scores by level', async () => {
    const service = new InMemoryScoreService(fixedDate)
    const levels: Level[] = [1, 2, 2, 3]
    for (const level of levels) {
      await service.submit({ name: `L${level}`, stars: 1, level, moves: 30 })
    }
    expect((await service.top(2)).every((e) => e.level === 2)).toBe(true)
    expect(await service.top(2)).toHaveLength(2)
  })

  it('starts empty', async () => {
    expect(await new InMemoryScoreService().top()).toEqual([])
  })
})