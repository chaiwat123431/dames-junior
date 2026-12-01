/** Colors of the board. The class names are written in full so Tailwind can find them. */
export interface BoardColors {
    readonly label: string
    readonly light: string
    readonly dark: string
    readonly lastMove: string
    readonly border: string
}

export type BoardTheme = 'bois' | 'foret' | 'ocean'

export const BOARD_THEMES: Record<BoardTheme, BoardColors> = {
    bois: { label: 'Bois', light: 'bg-amber-100', dark: 'bg-amber-800', lastMove: 'bg-amber-600', border: 'border-amber-900' },
    foret: { label: 'Forêt', light: 'bg-lime-100', dark: 'bg-emerald-800', lastMove: 'bg-emerald-600', border: 'border-emerald-950' },
    ocean: { label: 'Océan', light: 'bg-sky-100', dark: 'bg-sky-800', lastMove: 'bg-sky-600', border: 'border-sky-950' },
}

export const THEME_NAMES = Object.keys(BOARD_THEMES) as BoardTheme[]

/** Choices of the child in the Paramètres screen. */
export interface Preferences {
    readonly sound: boolean
    readonly theme: BoardTheme
    /** Shows the squares where the selected piece can go. */
    readonly showMoves: boolean
}

export const DEFAULT_PREFERENCES: Preferences = { sound: true, theme: 'bois', showMoves: true }

/**
 * Reads the preferences saved as text. Anything missing or wrong (an old
 * version, a value changed by hand) is replaced by the default value.
 */
export function parsePreferences(text: string | null): Preferences {
    let saved: Record<string, unknown> = {}
    try {
        const value: unknown = JSON.parse(text ?? '{}')
        if (typeof value === 'object' && value !== null) saved = value as Record<string, unknown>
    } catch {
        // Not valid JSON: the default preferences are used.
    }
    return {
        sound: typeof saved.sound === 'boolean' ? saved.sound : DEFAULT_PREFERENCES.sound,
        theme: THEME_NAMES.includes(saved.theme as BoardTheme) ? (saved.theme as BoardTheme) : DEFAULT_PREFERENCES.theme,
        showMoves: typeof saved.showMoves === 'boolean' ? saved.showMoves : DEFAULT_PREFERENCES.showMoves,
    }
}

/** The part of the browser storage that is used (the tests give a fake one). */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>

export const PREFERENCES_KEY = 'dames-junior.preferences'

/**
 * Keeps the preferences on this device only, in the browser storage: nothing is
 * sent to the server. The storage can be missing or refuse to work (private
 * browsing), so every access is protected and the defaults are used instead.
 */
export class PreferencesStore {
    private readonly storage: KeyValueStorage | null

    constructor(storage: KeyValueStorage | null) {
        this.storage = storage
    }

    load(): Preferences {
        try {
            return parsePreferences(this.storage?.getItem(PREFERENCES_KEY) ?? null)
        } catch {
            return DEFAULT_PREFERENCES
        }
    }

    save(preferences: Preferences): void {
        try {
            this.storage?.setItem(PREFERENCES_KEY, JSON.stringify(preferences))
        } catch {
            // The storage refused: the choice still works until the page is closed.
        }
    }
}

/** The browser storage, or null when it cannot be used. */
export function browserStorage(): KeyValueStorage | null {
    try {
        return window.localStorage
    } catch {
        return null
    }
}