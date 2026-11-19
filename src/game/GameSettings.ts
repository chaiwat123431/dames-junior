import type { Difficulty } from '../ai/OpponentFactory'

export type GameMode = 'solo' | 'duo'

/** Choices made on the setup screen, used to start a game. */
export interface GameSettings {
    readonly mode: GameMode
    readonly difficulty: Difficulty
    /** First name plays the dark pieces, second name the light pieces. */
    readonly playerNames: readonly [string, string]
}

export const NAME_MAX_LENGTH = 12
export const COMPUTER_NAME = 'Ordinateur'

// Letters (accents included), digits, spaces, hyphens and apostrophes only.
const NAME_PATTERN = /^[\p{L}\p{N}' -]+$/u

/** Removes spaces at both ends and keeps a single space between words. */
export function cleanPlayerName(name: string): string {
    return name.trim().replace(/\s+/g, ' ')
}

/** Returns an error message to show the child, or null when the name is valid. */
export function validatePlayerName(name: string): string | null {
    const cleaned = cleanPlayerName(name)
    if (cleaned.length === 0) return 'Écris ton nom.'
    if (cleaned.length > NAME_MAX_LENGTH) return `Ton nom doit avoir ${NAME_MAX_LENGTH} caractères au maximum.`
    if (!NAME_PATTERN.test(cleaned)) return 'Utilise seulement des lettres et des chiffres.'
    return null
}

export function createGameSettings(mode: GameMode, difficulty: Difficulty, names: readonly string[]): GameSettings {
    const first = cleanPlayerName(names[0] ?? '')
    const second = mode === 'solo' ? COMPUTER_NAME : cleanPlayerName(names[1] ?? '')
    return { mode, difficulty, playerNames: [first, second] }
}