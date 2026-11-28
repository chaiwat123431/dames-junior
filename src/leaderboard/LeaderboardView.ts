import { DIFFICULTIES, opponentFactoryFor } from '../ai/OpponentFactory'
import { type Level, MAX_STARS } from '../scoring/score'
import type { ScoreEntry } from '../scoring/ScoreService'

/** Which scores are shown: every level together, or one level only. */
export type LevelFilter = 'all' | Level

export interface FilterOption {
    readonly value: LevelFilter
    readonly label: string
}

/** Tabs above the table: all levels, then one tab per difficulty (same names as the game setup). */
export const FILTER_OPTIONS: readonly FilterOption[] = [
    { value: 'all', label: 'Tous' },
    ...DIFFICULTIES.map((difficulty) => {
        const factory = opponentFactoryFor(difficulty)
        return { value: factory.level, label: factory.label }
    }),
]

export interface RankedEntry {
    readonly rank: number
    readonly entry: ScoreEntry
}

/** The level to ask the ScoreService for (undefined means every level). */
export function levelOf(filter: LevelFilter): Level | undefined {
    return filter === 'all' ? undefined : filter
}

export function levelName(level: Level): string {
    return FILTER_OPTIONS.find((option) => option.value === level)?.label ?? ''
}

/**
 * Gives a rank to each entry. The entries are already sorted, best first.
 * Two entries with the same score and the same number of moves share their
 * rank, like at the Olympics: 1, 1, 3.
 */
export function rankEntries(entries: readonly ScoreEntry[]): RankedEntry[] {
    const ranked: RankedEntry[] = []
    entries.forEach((entry, index) => {
        const previous = ranked[index - 1]
        const tied = previous && previous.entry.score === entry.score && previous.entry.moves === entry.moves
        ranked.push({ rank: tied ? previous.rank : index + 1, entry })
    })
    return ranked
}

/** A medal for the podium, the number for the others. */
export function medal(rank: number): string {
    return ['🥇', '🥈', '🥉'][rank - 1] ?? String(rank)
}

/** For example ★★☆ for two stars out of three. */
export function starText(stars: number): string {
    return '★'.repeat(stars) + '☆'.repeat(MAX_STARS - stars)
}

/** For example "27 nov. 2026" (Québec time). */
export function formatDate(isoDate: string): string {
    const format = new Intl.DateTimeFormat('fr-CA', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'America/Toronto',
    })
    return format.format(new Date(isoDate))
}