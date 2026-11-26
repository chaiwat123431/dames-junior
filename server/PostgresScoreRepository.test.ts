import { neon } from '@neondatabase/serverless'
import { afterAll, describe, expect, it } from 'vitest'
import type { ScoreEntry } from '../src/scoring/ScoreService'
import { PostgresScoreRepository } from './PostgresScoreRepository'

/**
 * Test with the real database. It only runs with "npm run test:db", which
 * reads DATABASE_URL from the .env file; "npm test" skips it.
 */
const url = process.env.DATABASE_URL
const TEST_NAME = 'Test auto'

describe.skipIf(!url)('PostgresScoreRepository (real database)', () => {
  const repository = new PostgresScoreRepository(url)

  afterAll(async () => {
    // Removes the line added by the test, so the real leaderboard stays clean.
    const sql = neon(url!)
    await sql`DELETE FROM scores WHERE name = ${TEST_NAME}`
  })

  it('saves an entry and reads it back', async () => {
    const entry: ScoreEntry = { name: TEST_NAME, stars: 3, level: 3, moves: 1, score: 9, date: new Date().toISOString() }
    await repository.add(entry)
    expect(await repository.top(10, 3)).toContainEqual(entry)
  })
})