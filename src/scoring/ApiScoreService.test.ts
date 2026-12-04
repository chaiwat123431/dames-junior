import { describe, expect, it } from 'vitest'
import { ApiScoreService, type Fetcher, ScoreServiceError } from './ApiScoreService'
import type { ScoreEntry } from './ScoreService'

interface Call {
  url: string
  init?: RequestInit
}

/** Fake fetch for the tests: remembers the calls and always gives the same answer. */
function fakeFetch(status: number, body: unknown): { fetcher: Fetcher; calls: Call[] } {
  const calls: Call[] = []
  const fetcher: Fetcher = async (url, init) => {
    calls.push({ url, init })
    const text = typeof body === 'string' ? body : JSON.stringify(body)
    return new Response(text, { status })
  }
  return { fetcher, calls }
}

const entry: ScoreEntry = { name: 'Léa', stars: 3, level: 2, moves: 27, score: 6, date: '2026-12-02T20:00:00.000Z' }

describe('ApiScoreService.top', () => {
  it('asks the server for every level', async () => {
    const { fetcher, calls } = fakeFetch(200, [entry])
    expect(await new ApiScoreService('/api/scores', fetcher).top()).toEqual([entry])
    expect(calls[0].url).toBe('/api/scores')
  })

  it('asks the server for one level', async () => {
    const { fetcher, calls } = fakeFetch(200, [])
    await new ApiScoreService('/api/scores', fetcher).top(3)
    expect(calls[0].url).toBe('/api/scores?level=3')
  })

  it('throws an error when the server fails', async () => {
    const { fetcher } = fakeFetch(500, { error: 'Server error' })
    await expect(new ApiScoreService('/api/scores', fetcher).top()).rejects.toThrow('Server error')
  })
})

describe('ApiScoreService.submit', () => {
  it('sends only the name, stars, level and moves, as JSON', async () => {
    const { fetcher, calls } = fakeFetch(201, entry)
    const saved = await new ApiScoreService('/api/scores', fetcher).submit({ name: 'Léa', stars: 3, level: 2, moves: 27 })
    expect(saved).toEqual(entry)
    expect(calls[0].init?.method).toBe('POST')
    expect(JSON.parse(String(calls[0].init?.body))).toEqual({ name: 'Léa', stars: 3, level: 2, moves: 27 })
  })

  it('gives the status and the message of the server when the score is refused', async () => {
    const { fetcher } = fakeFetch(429, { error: 'Too many scores, try again later' })
    const error = await new ApiScoreService('/api/scores', fetcher)
      .submit({ name: 'Léa', stars: 3, level: 2, moves: 27 })
      .catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ScoreServiceError)
    expect((error as ScoreServiceError).status).toBe(429)
    expect((error as ScoreServiceError).message).toBe('Too many scores, try again later')
  })

  it('still throws a clear error when the answer is not JSON', async () => {
    const { fetcher } = fakeFetch(404, '<html>Not found</html>')
    await expect(new ApiScoreService('/api/scores', fetcher).top()).rejects.toThrow('Request failed (404)')
  })
})