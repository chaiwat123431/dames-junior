import { describe, expect, it } from 'vitest'
import type { ScoreEntry } from '../scoring/ScoreService'
import { FILTER_OPTIONS, formatDate, levelName, levelOf, medal, rankEntries, starText } from './LeaderboardView'

function entry(name: string, score: number, moves: number): ScoreEntry {
    return { name, stars: 3, level: 3, score, moves, date: '2026-11-27T15:00:00.000Z' }
}

describe('filters', () => {
    it('offers all levels first, then the three difficulties', () => {
        expect(FILTER_OPTIONS.map((option) => option.label)).toEqual(['Tous', 'Facile', 'Moyen', 'Difficile'])
    })

    it('asks the service for every level or for one level', () => {
        expect(levelOf('all')).toBeUndefined()
        expect(levelOf(2)).toBe(2)
    })

    it('gives the name of a level', () => {
        expect(levelName(1)).toBe('Facile')
        expect(levelName(3)).toBe('Difficile')
    })
})

describe('rankEntries', () => {
    it('numbers the entries from 1', () => {
        const ranked = rankEntries([entry('A', 9, 20), entry('B', 6, 30), entry('C', 3, 25)])
        expect(ranked.map((r) => r.rank)).toEqual([1, 2, 3])
    })

    it('gives the same rank to a tie, then skips a number', () => {
        const ranked = rankEntries([entry('A', 9, 20), entry('B', 9, 20), entry('C', 9, 35)])
        expect(ranked.map((r) => r.rank)).toEqual([1, 1, 3])
    })

    it('returns an empty list when there is no score', () => {
        expect(rankEntries([])).toEqual([])
    })
})

describe('texts of the leaderboard', () => {
    it('shows a medal for the podium and the number after', () => {
        expect([1, 2, 3, 4].map(medal)).toEqual(['🥇', '🥈', '🥉', '4'])
    })

    it('draws the stars won out of three', () => {
        expect(starText(2)).toBe('★★☆')
        expect(starText(3)).toBe('★★★')
    })

    it('writes the date in French, Québec time', () => {
        expect(formatDate('2026-11-27T15:00:00.000Z')).toBe('27 nov. 2026')
        // 2 a.m. in UTC is still the evening before in Québec.
        expect(formatDate('2026-11-28T02:00:00.000Z')).toBe('27 nov. 2026')
    })
})