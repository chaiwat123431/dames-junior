import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Level } from '../src/scoring/score'
import { type ScoreEntry, compareEntries } from '../src/scoring/ScoreService'
import { RateLimiter } from './RateLimiter'
import { type ApiDependencies, getScores, postScore } from './scoreApi'
import type { ScoreRepository } from './ScoreRepository'

/** Fake repository for the tests: keeps the entries in an array. */
class FakeScoreRepository implements ScoreRepository {
  readonly entries: ScoreEntry[] = []

  async top(limit: number, level?: Level): Promise<ScoreEntry[]> {
    return this.entries
      .filter((entry) => level === undefined || entry.level === level)
      .sort(compareEntries)
      .slice(0, limit)
  }

  async add(entry: ScoreEntry): Promise<void> {
    this.entries.push(entry)
  }
}

/** Repository that always fails, like a database that cannot be reached. */
class BrokenScoreRepository implements ScoreRepository {
  async top(): Promise<ScoreEntry[]> {
    throw new Error('connection refused at 10.0.0.1:5432')
  }

  async add(): Promise<void> {
    throw new Error('connection refused at 10.0.0.1:5432')
  }
}

const NOW = new Date('2026-11-26T15:00:00.000Z')

function dependencies(repository: ScoreRepository = new FakeScoreRepository()): ApiDependencies {
  return { repository, limiter: new RateLimiter(5, 60_000), now: () => NOW }
}

function post(body: unknown, address = '1.2.3.4'): Request {
  return new Request('https://dames.test/api/scores', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': address },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

function get(query = ''): Request {
  return new Request(`https://dames.test/api/scores${query}`)
}

function entry(name: string, stars: number, level: Level, moves = 30): ScoreEntry {
  return { name, stars, level, moves, score: stars * level, date: NOW.toISOString() }
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('POST /api/scores', () => {
  it('saves a valid score and answers 201 with the saved entry', async () => {
    const repository = new FakeScoreRepository()
    const response = await postScore(post({ name: 'Léa', stars: 3, level: 2, moves: 27 }), dependencies(repository))
    expect(response.status).toBe(201)
    const expected = { name: 'Léa', stars: 3, level: 2, moves: 27, score: 6, date: NOW.toISOString() }
    expect(await response.json()).toEqual(expected)
    expect(repository.entries).toEqual([expected])
  })

  it('computes the score itself and ignores a score sent by the browser', async () => {
    const repository = new FakeScoreRepository()
    await postScore(post({ name: 'Léa', stars: 1, level: 1, moves: 20, score: 999 }), dependencies(repository))
    expect(repository.entries[0].score).toBe(1)
  })

  it('answers 400 to an invalid score and saves nothing', async () => {
    const repository = new FakeScoreRepository()
    const response = await postScore(post({ name: '<b>hack</b>', stars: 3, level: 2, moves: 27 }), dependencies(repository))
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'Invalid name' })
    expect(repository.entries).toEqual([])
  })

  it('answers 400 when the body is not JSON', async () => {
    const response = await postScore(post('not json'), dependencies())
    expect(response.status).toBe(400)
  })

  it('answers 413 when the body is too large', async () => {
    const response = await postScore(post({ name: 'Léa', padding: 'x'.repeat(2000) }), dependencies())
    expect(response.status).toBe(413)
  })

  it('answers 429 when the same address sends too many scores', async () => {
    const deps = dependencies()
    const score = { name: 'Léa', stars: 3, level: 2, moves: 27 }
    for (let i = 0; i < 5; i++) expect((await postScore(post(score), deps)).status).toBe(201)
    expect((await postScore(post(score), deps)).status).toBe(429)
    expect((await postScore(post(score, '5.6.7.8'), deps)).status).toBe(201)
  })

  it('answers 500 without the details when the database fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => { })
    const response = await postScore(post({ name: 'Léa', stars: 3, level: 2, moves: 27 }), dependencies(new BrokenScoreRepository()))
    expect(response.status).toBe(500)
    expect(await response.text()).not.toContain('10.0.0.1')
  })
})

describe('GET /api/scores', () => {
  it('returns the best scores first, ten at most', async () => {
    const repository = new FakeScoreRepository()
    for (let i = 0; i < 12; i++) repository.entries.push(entry(`P${i}`, 1, 1, 40 - i))
    repository.entries.push(entry('Best', 3, 3))
    const response = await getScores(get(), dependencies(repository))
    const body = (await response.json()) as ScoreEntry[]
    expect(response.status).toBe(200)
    expect(body).toHaveLength(10)
    expect(body[0].name).toBe('Best')
  })

  it('filters by level', async () => {
    const repository = new FakeScoreRepository()
    repository.entries.push(entry('Easy', 3, 1), entry('Hard', 1, 3))
    const body = (await (await getScores(get('?level=1'), dependencies(repository))).json()) as ScoreEntry[]
    expect(body.map((e) => e.name)).toEqual(['Easy'])
  })

  it('answers 400 to an unknown level', async () => {
    expect((await getScores(get('?level=7'), dependencies())).status).toBe(400)
    expect((await getScores(get('?level=1%20OR%201=1'), dependencies())).status).toBe(400)
  })

  it('answers 500 without the details when the database fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => { })
    const response = await getScores(get(), dependencies(new BrokenScoreRepository()))
    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({ error: 'Server error' })
  })
})