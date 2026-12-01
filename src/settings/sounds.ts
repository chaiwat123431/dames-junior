import type { Move } from '../engine/types'
import { HUMAN_COLOR } from '../game/GameController'
import type { GameOutcome } from '../game/GameOutcome'

export type SoundEffect = 'move' | 'capture' | 'win' | 'lose'

/** Notes of each sound, one after the other: [frequency in Hz, duration in seconds]. */
export const TONES: Record<SoundEffect, readonly (readonly [number, number])[]> = {
    move: [[520, 0.08]],
    capture: [
        [660, 0.08],
        [880, 0.12],
    ],
    win: [
        [523, 0.15],
        [659, 0.15],
        [784, 0.3],
    ],
    lose: [
        [392, 0.2],
        [311, 0.35],
    ],
}

/** Strategy pattern: the game plays sounds without knowing if the sound is on or off. */
export interface SoundPlayer {
    play(effect: SoundEffect): void
}

/** Used when the sound is off: it does nothing (Null Object), so the game never checks the option. */
export class SilentSoundPlayer implements SoundPlayer {
    play(_effect: SoundEffect): void {
        // The sound is off.
    }
}

/** Plays short notes made by the browser (Web Audio API), so the game needs no sound file. */
export class WebAudioSoundPlayer implements SoundPlayer {
    private context: AudioContext | null = null

    play(effect: SoundEffect): void {
        try {
            // Browsers only allow sound after a click, so the audio is created at the first sound.
            this.context ??= new AudioContext()
            if (this.context.state === 'suspended') void this.context.resume()

            let start = this.context.currentTime
            for (const [frequency, duration] of TONES[effect]) {
                const oscillator = this.context.createOscillator()
                const volume = this.context.createGain()
                oscillator.type = 'triangle'
                oscillator.frequency.value = frequency
                volume.gain.setValueAtTime(0.2, start)
                volume.gain.exponentialRampToValueAtTime(0.001, start + duration)
                oscillator.connect(volume).connect(this.context.destination)
                oscillator.start(start)
                oscillator.stop(start + duration)
                start += duration
            }
        } catch {
            // No sound on this browser: the game goes on silently.
        }
    }
}

const silentPlayer = new SilentSoundPlayer()
const webAudioPlayer = new WebAudioSoundPlayer()

export function soundPlayerFor(enabled: boolean): SoundPlayer {
    return enabled ? webAudioPlayer : silentPlayer
}

export function soundForMove(move: Move): SoundEffect {
    return move.captured.length > 0 ? 'capture' : 'move'
}

/** In solo mode, a lost game or a draw plays the sad sound; otherwise someone won. */
export function soundForEnd(outcome: GameOutcome): SoundEffect {
    const childWon = outcome.status.kind === 'won' && outcome.status.winner === HUMAN_COLOR
    return outcome.settings.mode === 'solo' && !childWon ? 'lose' : 'win'
}