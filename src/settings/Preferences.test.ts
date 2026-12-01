import { describe, expect, it } from 'vitest'
import {
    BOARD_THEMES,
    DEFAULT_PREFERENCES,
    type KeyValueStorage,
    PREFERENCES_KEY,
    PreferencesStore,
    THEME_NAMES,
    parsePreferences,
} from './Preferences'

/** Fake browser storage for the tests: keeps the values in a Map. */
class FakeStorage implements KeyValueStorage {
    readonly values = new Map<string, string>()

    getItem(key: string): string | null {
        return this.values.get(key) ?? null
    }

    setItem(key: string, value: string): void {
        this.values.set(key, value)
    }
}

/** Storage that refuses to work, like in some private browsing modes. */
class BrokenStorage implements KeyValueStorage {
    getItem(): string | null {
        throw new Error('SecurityError')
    }

    setItem(): void {
        throw new Error('QuotaExceededError')
    }
}

describe('parsePreferences', () => {
    it('gives the default preferences when nothing is saved', () => {
        expect(parsePreferences(null)).toEqual(DEFAULT_PREFERENCES)
    })

    it('reads saved preferences', () => {
        const saved = { sound: false, theme: 'ocean', showMoves: false }
        expect(parsePreferences(JSON.stringify(saved))).toEqual(saved)
    })

    it('replaces each wrong value by its default', () => {
        const text = JSON.stringify({ sound: 'yes', theme: 'rainbow', showMoves: false })
        expect(parsePreferences(text)).toEqual({ sound: true, theme: 'bois', showMoves: false })
    })

    it('gives the defaults when the text is not JSON', () => {
        expect(parsePreferences('{broken')).toEqual(DEFAULT_PREFERENCES)
        expect(parsePreferences('42')).toEqual(DEFAULT_PREFERENCES)
    })
})

describe('PreferencesStore', () => {
    it('saves the preferences and reads them back', () => {
        const storage = new FakeStorage()
        const choice = { sound: false, theme: 'foret' as const, showMoves: true }
        new PreferencesStore(storage).save(choice)
        expect(storage.values.has(PREFERENCES_KEY)).toBe(true)
        expect(new PreferencesStore(storage).load()).toEqual(choice)
    })

    it('works without storage, with the default preferences', () => {
        const store = new PreferencesStore(null)
        expect(() => store.save({ ...DEFAULT_PREFERENCES, sound: false })).not.toThrow()
        expect(store.load()).toEqual(DEFAULT_PREFERENCES)
    })

    it('never crashes when the storage refuses to work', () => {
        const store = new PreferencesStore(new BrokenStorage())
        expect(store.load()).toEqual(DEFAULT_PREFERENCES)
        expect(() => store.save(DEFAULT_PREFERENCES)).not.toThrow()
    })
})

describe('board themes', () => {
    it('has three themes, each with a name and its colors', () => {
        expect(THEME_NAMES).toEqual(['bois', 'foret', 'ocean'])
        for (const name of THEME_NAMES) {
            expect(BOARD_THEMES[name].label).not.toBe('')
            expect(BOARD_THEMES[name].dark).toMatch(/^bg-/)
        }
    })
})