import { cleanPlayerName, validatePlayerName } from '../src/game/GameSettings.js'
import { type Level, MAX_STARS } from '../src/scoring/score.js'
import type { NewScore } from '../src/scoring/ScoreService.js'

/** No game of draughts needs more moves than this. */
export const MAX_MOVES = 500

export type ValidationResult =
  | { readonly ok: true; readonly score: NewScore }
  | { readonly ok: false; readonly error: string }

function isIntegerBetween(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
}

/**
 * Checks a score received from the internet. Nothing sent by the browser is
 * trusted: every field is checked again, with the same rules as the game.
 */
export function parseNewScore(body: unknown): ValidationResult {
  if (typeof body !== 'object' || body === null) return { ok: false, error: 'Invalid score' }
  const { name, stars, level, moves } = body as Record<string, unknown>

  if (typeof name !== 'string' || validatePlayerName(name) !== null) return { ok: false, error: 'Invalid name' }
  // A lost game gives no star, so it never goes in the leaderboard.
  if (!isIntegerBetween(stars, 1, MAX_STARS)) return { ok: false, error: 'Invalid stars' }
  if (!isIntegerBetween(level, 1, 3)) return { ok: false, error: 'Invalid level' }
  if (!isIntegerBetween(moves, 1, MAX_MOVES)) return { ok: false, error: 'Invalid moves' }

  return { ok: true, score: { name: cleanPlayerName(name), stars, level: level as Level, moves } }
}