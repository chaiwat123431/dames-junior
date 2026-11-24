import type { GameStatus } from '../engine/GameState'
import type { GameResult } from '../scoring/score'
import type { NewScore } from '../scoring/ScoreService'
import type { GameSettings } from './GameSettings'

/** Everything the end screen needs to know about a finished game. */
export interface GameOutcome {
    readonly settings: GameSettings
    /** Final status of the game: a win or a draw. */
    readonly status: Exclude<GameStatus, { kind: 'playing' }>
    /** Only for a solo game: what is needed to compute the stars. */
    readonly result: GameResult | null
}

export interface OutcomeText {
    readonly title: string
    readonly message: string
}

/** Name of the player who won, or null for a draw. Dark pieces belong to the first player. */
export function winnerName(outcome: GameOutcome): string | null {
    if (outcome.status.kind === 'draw') return null
    const [first, second] = outcome.settings.playerNames
    return outcome.status.winner === 'dark' ? first : second
}

export function describeOutcome(outcome: GameOutcome): OutcomeText {
    if (outcome.status.kind === 'draw') {
        return { title: 'Partie nulle', message: 'Personne ne gagne cette fois-ci.' }
    }
    const name = winnerName(outcome)
    if (outcome.settings.mode === 'solo' && outcome.status.winner === 'light') {
        return { title: "L'ordinateur gagne", message: 'Essaie encore, tu vas y arriver !' }
    }
    return { title: `Bravo ${name} !`, message: 'Tu as gagné la partie.' }
}

/** The score to save in the leaderboard. Only a won solo game gives a score. */
export function toNewScore(outcome: GameOutcome, stars: number): NewScore | null {
    const { result, settings } = outcome
    if (settings.mode !== 'solo' || result === null || !result.won) return null
    return { name: settings.playerNames[0], stars, level: result.level, moves: result.moves }
}