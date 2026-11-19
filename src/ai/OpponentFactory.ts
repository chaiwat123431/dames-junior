import { EasyStrategy } from './EasyStrategy'
import { type Evaluator, MaterialEvaluator } from './Evaluator'
import { MinimaxStrategy } from './MinimaxStrategy'
import type { MoveStrategy, RandomSource } from './MoveStrategy'

export type Difficulty = 'facile' | 'moyen' | 'difficile'

export const DIFFICULTIES: readonly Difficulty[] = ['facile', 'moyen', 'difficile']

/**
 * Factory pattern: the game asks a factory for its opponent instead of
 * creating the strategies itself. Each difficulty has its own concrete factory
 * (like ILoggerFactory, ConsoleLoggerFactory and FileLoggerFactory in the course).
 */
export interface OpponentFactory {
    /** Multiplier used by the score: 1, 2 or 3. */
    readonly level: 1 | 2 | 3
    readonly label: string
    createOpponent(): MoveStrategy
}

export class EasyOpponentFactory implements OpponentFactory {
    readonly level = 1
    readonly label = 'Facile'
    private readonly random: RandomSource
    private readonly evaluator: Evaluator

    constructor(random: RandomSource = Math.random, evaluator: Evaluator = new MaterialEvaluator()) {
        this.random = random
        this.evaluator = evaluator
    }

    createOpponent(): MoveStrategy {
        return new EasyStrategy(new MinimaxStrategy(this.evaluator, 1, this.random), 0.35, this.random)
    }
}

export class MediumOpponentFactory implements OpponentFactory {
    readonly level = 2
    readonly label = 'Moyen'
    private readonly random: RandomSource
    private readonly evaluator: Evaluator

    constructor(random: RandomSource = Math.random, evaluator: Evaluator = new MaterialEvaluator()) {
        this.random = random
        this.evaluator = evaluator
    }

    createOpponent(): MoveStrategy {
        return new MinimaxStrategy(this.evaluator, 3, this.random)
    }
}

export class HardOpponentFactory implements OpponentFactory {
    readonly level = 3
    readonly label = 'Difficile'
    private readonly random: RandomSource
    private readonly evaluator: Evaluator

    constructor(random: RandomSource = Math.random, evaluator: Evaluator = new MaterialEvaluator()) {
        this.random = random
        this.evaluator = evaluator
    }

    createOpponent(): MoveStrategy {
        return new MinimaxStrategy(this.evaluator, 5, this.random)
    }
}

export function opponentFactoryFor(difficulty: Difficulty, random: RandomSource = Math.random): OpponentFactory {
    switch (difficulty) {
        case 'facile':
            return new EasyOpponentFactory(random)
        case 'moyen':
            return new MediumOpponentFactory(random)
        case 'difficile':
            return new HardOpponentFactory(random)
    }
}

/** Search depth for hints: strong enough to help, quick enough to feel instant. */
export const HINT_DEPTH = 4

/** The hint uses the same algorithm as the opponent, always choosing the same move for the same position. */
export function createHintStrategy(evaluator: Evaluator = new MaterialEvaluator()): MoveStrategy {
    return new MinimaxStrategy(evaluator, HINT_DEPTH, () => 0)
}