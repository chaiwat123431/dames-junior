import type { Level } from './score'
import type { NewScore, ScoreEntry, ScoreService } from './ScoreService'

/** Error shown when the server cannot be reached or refuses a request. */
export class ScoreServiceError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

/** The fetch function of the browser (the tests give a fake one). */
export type Fetcher = (url: string, init?: RequestInit) => Promise<Response>

/**
 * The leaderboard of the server (GET and POST /api/scores). It implements the
 * same ScoreService interface as the in-memory version, so the screens did not
 * change when it replaced it (dependency inversion).
 */
export class ApiScoreService implements ScoreService {
  private readonly url: string
  private readonly fetcher: Fetcher

  constructor(url = '/api/scores', fetcher: Fetcher = (input, init) => fetch(input, init)) {
    this.url = url
    this.fetcher = fetcher
  }

  async top(level?: Level): Promise<ScoreEntry[]> {
    const url = level === undefined ? this.url : `${this.url}?level=${level}`
    const response = await this.fetcher(url)
    await this.check(response)
    return (await response.json()) as ScoreEntry[]
  }

  /** Sends only what the child did; the server computes the score and the date itself. */
  async submit(score: NewScore): Promise<ScoreEntry> {
    const response = await this.fetcher(this.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: score.name, stars: score.stars, level: score.level, moves: score.moves }),
    })
    await this.check(response)
    return (await response.json()) as ScoreEntry
  }

  private async check(response: Response): Promise<void> {
    if (response.ok) return
    // The server answers { "error": "..." }; another answer (for example an HTML page) is also handled.
    const body = (await response.json().catch(() => null)) as { error?: string } | null
    throw new ScoreServiceError(body?.error ?? `Request failed (${response.status})`, response.status)
  }
}