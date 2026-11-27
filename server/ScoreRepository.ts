import type { Level } from '../src/scoring/score.js'
import type { ScoreEntry } from '../src/scoring/ScoreService.js'

/**
 * Where the leaderboard is stored. The API only knows this interface
 * (dependency inversion): the tests use a fake in memory, and the deployed
 * function uses PostgreSQL.
 */
export interface ScoreRepository {
  /** The best entries, best first, for one level or for all levels. */
  top(limit: number, level?: Level): Promise<ScoreEntry[]>
  add(entry: ScoreEntry): Promise<void>
}