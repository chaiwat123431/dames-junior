import { type Level, computeScore } from '../src/scoring/score.js'
import { LEADERBOARD_SIZE, type ScoreEntry } from '../src/scoring/ScoreService.js'
import type { RateLimiter } from './RateLimiter.js'
import type { ScoreRepository } from './ScoreRepository.js'
import { parseNewScore } from './validation.js'

/** A score is about 60 characters long; anything much bigger is refused. */
export const MAX_BODY_LENGTH = 1000

export interface ApiDependencies {
  readonly repository: ScoreRepository
  readonly limiter: RateLimiter
  readonly now?: () => Date
}

const LEVELS = ['1', '2', '3']

/** GET /api/scores, or GET /api/scores?level=2 for one level only. */
export async function getScores(request: Request, deps: ApiDependencies): Promise<Response> {
  const levelParam = new URL(request.url).searchParams.get('level')
  if (levelParam !== null && !LEVELS.includes(levelParam)) return errorResponse(400, 'Invalid level')
  const level = levelParam === null ? undefined : (Number(levelParam) as Level)

  try {
    return Response.json(await deps.repository.top(LEADERBOARD_SIZE, level))
  } catch (error) {
    return serverError(error)
  }
}

/** POST /api/scores with a body like { "name": "Léa", "stars": 3, "level": 2, "moves": 27 }. */
export async function postScore(request: Request, deps: ApiDependencies): Promise<Response> {
  if (!deps.limiter.allow(clientAddress(request))) return errorResponse(429, 'Too many scores, try again later')

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_LENGTH) return errorResponse(413, 'Request too large')
  const text = await request.text()
  if (text.length > MAX_BODY_LENGTH) return errorResponse(413, 'Request too large')

  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return errorResponse(400, 'Invalid JSON')
  }

  const result = parseNewScore(body)
  if (!result.ok) return errorResponse(400, result.error)

  // The score and the date are computed by the server: a score sent by the browser is ignored.
  const now = deps.now ?? (() => new Date())
  const entry: ScoreEntry = {
    ...result.score,
    score: computeScore(result.score.stars, result.score.level),
    date: now().toISOString(),
  }

  try {
    await deps.repository.add(entry)
    return Response.json(entry, { status: 201 })
  } catch (error) {
    return serverError(error)
  }
}

/** Address of the visitor, given by Vercel in this header. */
function clientAddress(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  return forwarded?.split(',')[0].trim() || 'unknown'
}

function errorResponse(status: number, message: string): Response {
  return Response.json({ error: message }, { status })
}

/** The details stay in the server logs; the visitor only sees a short message, never a stack trace. */
function serverError(error: unknown): Response {
  console.error(error)
  return errorResponse(500, 'Server error')
}