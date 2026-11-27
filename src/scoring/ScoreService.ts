// The .js extension lets the server (Node.js) load this file too.
import { type Level, computeScore } from './score.js'

/** A score sent by the game at the end of a won solo game. */
export interface NewScore {
  readonly name: string
  readonly stars: number
  readonly level: Level
  readonly moves: number
}

/** A line of the leaderboard. The score and the date are added by the service, not by the game. */
export interface ScoreEntry extends NewScore {
  readonly score: number
  /** Date of the game, as an ISO string (e.g. "2026-11-19T22:30:00.000Z"). */
  readonly date: string
}

export const LEADERBOARD_SIZE = 10

/** Higher score first; when two scores are equal, the game won in fewer moves comes first. */
export function compareEntries(a: ScoreEntry, b: ScoreEntry): number {
  if (a.score !== b.score) return b.score - a.score
  return a.moves - b.moves
}

/**
 * What the screens need from the leaderboard. The screens only know this
 * interface (dependency inversion): today they use the in-memory version,
 * and later the version that calls the server will replace it without any
 * change to the screens.
 */
export interface ScoreService {
  /** The best scores, best first, for one level or for all levels. */
  top(level?: Level): Promise<ScoreEntry[]>
  submit(score: NewScore): Promise<ScoreEntry>
}

/** Keeps the scores in memory. Used during development and in tests. */
export class InMemoryScoreService implements ScoreService {
  private readonly entries: ScoreEntry[] = []
  private readonly now: () => Date

  constructor(now: () => Date = () => new Date()) {
    this.now = now
  }

  async top(level?: Level): Promise<ScoreEntry[]> {
    return this.entries
      .filter((entry) => level === undefined || entry.level === level)
      .sort(compareEntries)
      .slice(0, LEADERBOARD_SIZE)
  }

  async submit(score: NewScore): Promise<ScoreEntry> {
    const entry: ScoreEntry = {
      ...score,
      score: computeScore(score.stars, score.level),
      date: this.now().toISOString(),
    }
    this.entries.push(entry)
    return entry
  }
}