import { neon } from '@neondatabase/serverless'
import type { Level } from '../src/scoring/score.js'
import type { ScoreEntry } from '../src/scoring/ScoreService.js'
import type { ScoreRepository } from './ScoreRepository.js'

interface ScoreRow {
  name: string
  stars: number
  level: number
  moves: number
  score: number
  created_at: string | Date
}

/**
 * Stores the leaderboard in PostgreSQL (hosted by Neon).
 * Every value is sent as a parameter (the ${...} parts), never pasted into the
 * text of the query, so a name like "'; DROP TABLE scores; --" is just a name.
 */
export class PostgresScoreRepository implements ScoreRepository {
  private readonly connectionString: string | undefined

  /** The connection string comes from an environment variable, never from the code. */
  constructor(connectionString: string | undefined) {
    this.connectionString = connectionString
  }

  async top(limit: number, level?: Level): Promise<ScoreEntry[]> {
    const sql = this.connect()
    const rows =
      level === undefined
        ? await sql`
            SELECT name, stars, level, moves, score, created_at FROM scores
            ORDER BY score DESC, moves ASC, created_at ASC
            LIMIT ${limit}`
        : await sql`
            SELECT name, stars, level, moves, score, created_at FROM scores
            WHERE level = ${level}
            ORDER BY score DESC, moves ASC, created_at ASC
            LIMIT ${limit}`
    return (rows as ScoreRow[]).map(toEntry)
  }

  async add(entry: ScoreEntry): Promise<void> {
    const sql = this.connect()
    await sql`
      INSERT INTO scores (name, stars, level, moves, score, created_at)
      VALUES (${entry.name}, ${entry.stars}, ${entry.level}, ${entry.moves}, ${entry.score}, ${entry.date})`
  }

  private connect() {
    if (!this.connectionString) throw new Error('DATABASE_URL is not set')
    return neon(this.connectionString)
  }
}

function toEntry(row: ScoreRow): ScoreEntry {
  return {
    name: row.name,
    stars: row.stars,
    level: row.level as Level,
    moves: row.moves,
    score: row.score,
    date: new Date(row.created_at).toISOString(),
  }
}