import { describe, expect, it } from 'vitest'
import { COMPUTER_NAME, NAME_MAX_LENGTH, cleanPlayerName, createGameSettings, validatePlayerName } from './GameSettings'

describe('cleanPlayerName', () => {
    it('removes extra spaces', () => {
        expect(cleanPlayerName('  Marie   Ève  ')).toBe('Marie Ève')
    })
})

describe('validatePlayerName', () => {
    it('accepts a simple name', () => {
        expect(validatePlayerName('Léa')).toBeNull()
    })

    it('accepts accents, digits, hyphens and apostrophes', () => {
        expect(validatePlayerName("Jean-Noël 2")).toBeNull()
        expect(validatePlayerName("D'Arcy")).toBeNull()
    })

    it('refuses an empty name or a name with only spaces', () => {
        expect(validatePlayerName('')).not.toBeNull()
        expect(validatePlayerName('    ')).not.toBeNull()
    })

    it('refuses a name that is too long', () => {
        expect(validatePlayerName('a'.repeat(NAME_MAX_LENGTH))).toBeNull()
        expect(validatePlayerName('a'.repeat(NAME_MAX_LENGTH + 1))).not.toBeNull()
    })

    it('refuses symbols that could be used to inject code', () => {
        expect(validatePlayerName('<script>')).not.toBeNull()
        expect(validatePlayerName('Léa; DROP')).not.toBeNull()
    })
})

describe('createGameSettings', () => {
    it('uses the computer as second player in solo mode', () => {
        expect(createGameSettings('solo', 'moyen', [' Léa '])).toEqual({
            mode: 'solo',
            difficulty: 'moyen',
            playerNames: ['Léa', COMPUTER_NAME],
        })
    })

    it('keeps both names in duo mode', () => {
        expect(createGameSettings('duo', 'facile', ['Léa', 'Noah']).playerNames).toEqual(['Léa', 'Noah'])
    })
})