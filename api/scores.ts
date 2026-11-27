import { PostgresScoreRepository } from '../server/PostgresScoreRepository.js'
import { RateLimiter } from '../server/RateLimiter.js'
import { type ApiDependencies, getScores, postScore } from '../server/scoreApi.js'

/** At most 5 scores per minute from the same address. */
const SCORES_PER_MINUTE = 5

const dependencies: ApiDependencies = {
  repository: new PostgresScoreRepository(process.env.DATABASE_URL),
  limiter: new RateLimiter(SCORES_PER_MINUTE, 60_000),
}

// Vercel calls GET or POST depending on the method of the request.
export function GET(request: Request): Promise<Response> {
  return getScores(request, dependencies)
}

export function POST(request: Request): Promise<Response> {
  return postScore(request, dependencies)
}