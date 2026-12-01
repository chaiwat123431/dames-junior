import { describe, expect, it } from 'vitest'
import type { Move } from '../engine/types'
import type { GameOutcome } from '../game/GameOutcome'
import { createGameSettings } from '../game/GameSettings'
import { SilentSoundPlayer, TONES, WebAudioSoundPlayer, soundForEnd, soundForMove, soundPlayerFor } from './sounds'

const simpleMove: Move = { from: { row: 5, col: 0 }, path: [{ row: 4, col: 1 }], captured: [] }
const captureMove: Move = { from: { row: 5, col: 0 }, path: [{ row: 3, col: 2 }], captured: [{ row: 4, col: 1 }] }

const solo = createGameSettings('solo', 'facile', ['Léa'])
const duo = createGameSettings('duo', 'facile', ['Léa', 'Noah'])

function outcome(settings: typeof solo, status: GameOutcome['status']): GameOutcome {
    return { settings, status, result: null }
}

describe('soundForMove', () => {
    it('plays a different sound for a capture', () => {
        expect(soundForMove(simpleMove)).toBe('move')
        expect(soundForMove(captureMove)).toBe('capture')
    })
})

describe('soundForEnd', () => {
    it('celebrates when the child beats the computer', () => {
        expect(soundForEnd(outcome(solo, { kind: 'won', winner: 'dark' }))).toBe('win')
    })

    it('plays the sad sound when the computer wins or for a draw', () => {
        expect(soundForEnd(outcome(solo, { kind: 'won', winner: 'light' }))).toBe('lose')
        expect(soundForEnd(outcome(solo, { kind: 'draw' }))).toBe('lose')
    })

    it('always celebrates in two-player mode, because one of the children won', () => {
        expect(soundForEnd(outcome(duo, { kind: 'won', winner: 'light' }))).toBe('win')
    })
})

describe('sound players', () => {
    it('gives the silent player when the sound is off', () => {
        expect(soundPlayerFor(false)).toBeInstanceOf(SilentSoundPlayer)
        expect(soundPlayerFor(true)).toBeInstanceOf(WebAudioSoundPlayer)
    })

    it('does not crash where there is no audio (like in the tests)', () => {
        expect(() => new WebAudioSoundPlayer().play('win')).not.toThrow()
    })

    it('has notes for every sound', () => {
        for (const notes of Object.values(TONES)) expect(notes.length).toBeGreaterThan(0)
    })
})