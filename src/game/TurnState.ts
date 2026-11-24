import type { Move } from '../engine/types'
import type { GameController } from './GameController'

export type TurnName = 'humanTurn' | 'computerTurn' | 'gameOver'

/**
 * State pattern: the controller behaves differently depending on whose turn it is.
 * Each situation is a class; the controller asks its current state what to do
 * (like IGameState in the PokerWeb example of the course).
 */
export interface TurnState {
  readonly name: TurnName
  canPlayHuman(controller: GameController): boolean
  canRequestHint(controller: GameController): boolean
  canUndo(controller: GameController): boolean
  playHuman(controller: GameController, move: Move): void
  playComputer(controller: GameController): Move | null
  requestHint(controller: GameController): Move | null
  undo(controller: GameController): void
  resign(controller: GameController): void
}

export class InvalidActionError extends Error { }

/** By default, every action is refused. Each state allows only what makes sense for it. */
abstract class BaseTurnState implements TurnState {
  abstract readonly name: TurnName

  canPlayHuman(_controller: GameController): boolean {
    return false
  }

  canRequestHint(_controller: GameController): boolean {
    return false
  }

  canUndo(_controller: GameController): boolean {
    return false
  }

  playHuman(_controller: GameController, _move: Move): void {
    throw new InvalidActionError(`Cannot play a move during ${this.name}`)
  }

  playComputer(_controller: GameController): Move | null {
    return null
  }

  requestHint(_controller: GameController): Move | null {
    return null
  }

  undo(_controller: GameController): void {
    throw new InvalidActionError(`Cannot undo during ${this.name}`)
  }

  resign(_controller: GameController): void {
    throw new InvalidActionError(`Cannot resign during ${this.name}`)
  }
}

export class HumanTurnState extends BaseTurnState {
  readonly name = 'humanTurn'

  canPlayHuman(_controller: GameController): boolean {
    return true
  }

  canRequestHint(controller: GameController): boolean {
    return controller.settings.mode === 'solo'
  }

  canUndo(controller: GameController): boolean {
    return controller.settings.mode === 'solo' && controller.hasHistory()
  }

  playHuman(controller: GameController, move: Move): void {
    controller.applyMove(move)
  }

  requestHint(controller: GameController): Move | null {
    if (!this.canRequestHint(controller)) return null
    return controller.computeHint()
  }

  undo(controller: GameController): void {
    if (!this.canUndo(controller)) throw new InvalidActionError('Nothing to undo')
    controller.undoUntilHumanTurn()
  }

  resign(controller: GameController): void {
    controller.endByResignation()
  }
}

export class ComputerTurnState extends BaseTurnState {
  readonly name = 'computerTurn'

  playComputer(controller: GameController): Move | null {
    return controller.applyComputerMove()
  }
}

export class GameOverState extends BaseTurnState {
  readonly name = 'gameOver'
}