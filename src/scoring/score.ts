export type Level = 1 | 2 | 3

/** What happened in a finished solo game, as needed to compute the stars. */
export interface GameResult {
  readonly won: boolean
  readonly hintsUsed: number
  readonly undosUsed: number
  /** Pieces the player still has on the board at the end. */
  readonly piecesLeft: number
  /** Difficulty level of the computer: 1, 2 or 3. */
  readonly level: Level
  /** Moves played by the player (not counting the computer's moves). */
  readonly moves: number
}

export const MAX_STARS = 3
export const PIECES_FOR_THIRD_STAR = 6

/**
 * One star for the win, a second one when no hint was asked and no move was
 * undone, a third one when at least six pieces are left. A loss gives no star.
 */
export function computeStars(result: GameResult): number {
  if (!result.won) return 0
  let stars = 1
  if (result.hintsUsed === 0 && result.undosUsed === 0) stars++
  if (result.piecesLeft >= PIECES_FOR_THIRD_STAR) stars++
  return stars
}

/** The score shown in the leaderboard: stars multiplied by the level (9 at most). */
export function computeScore(stars: number, level: Level): number {
  return stars * level
}