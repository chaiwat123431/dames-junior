import { type OpponentFactory, createHintStrategy, opponentFactoryFor } from '../ai/OpponentFactory'
import type { MoveStrategy } from '../ai/MoveStrategy'
import { Game } from '../engine/Game'
import type { GameEvent, GameObserver } from '../engine/GameObserver'
import { type GameState, createGameState } from '../engine/GameState'
import { legalMoves } from '../engine/rules'
import { type Color, type Move, type Position, destination, opponent, samePosition } from '../engine/types'
import type { GameResult } from '../scoring/score'
import type { GameOutcome } from './GameOutcome'
import type { GameSettings } from './GameSettings'
import { ComputerTurnState, GameOverState, HumanTurnState, type TurnName, type TurnState } from './TurnState'

/** In solo mode the child always plays the dark pieces, which move first. */
export const HUMAN_COLOR: Color = 'dark'

export interface ControllerOptions {
  /** Replaces the opponent built from the difficulty (used by the tests). */
  readonly opponent?: MoveStrategy
  readonly hint?: MoveStrategy
  readonly initial?: GameState
}

/**
 * Link between the screens and the game logic: whose turn it is, the
 * computer's moves, hints, undo and resignation. It contains no React code.
 *
 * It is the context of the State pattern (it delegates every action to its
 * current TurnState), and it is both an observer of the Game and a subject
 * for the screens (Observer pattern).
 */
export class GameController implements GameObserver {
  readonly settings: GameSettings
  private readonly game: Game
  private readonly factory: OpponentFactory
  private readonly opponent: MoveStrategy
  private readonly hint: MoveStrategy
  private readonly observers = new Set<GameObserver>()
  private turnState: TurnState
  private hints = 0
  private undos = 0
  private resignedColor: Color | null = null

  constructor(settings: GameSettings, options: ControllerOptions = {}) {
    this.settings = settings
    this.factory = opponentFactoryFor(settings.difficulty)
    this.opponent = options.opponent ?? this.factory.createOpponent()
    this.hint = options.hint ?? createHintStrategy()
    this.game = new Game(options.initial ?? createGameState())
    this.game.attach(this)
    this.turnState = this.stateForCurrentPosition()
  }

  // ----- Information for the screens -----

  get state(): GameState {
    return this.game.state
  }

  get turn(): TurnName {
    return this.turnState.name
  }

  get hintsUsed(): number {
    return this.hints
  }

  get undosUsed(): number {
    return this.undos
  }

  isHumanTurn(): boolean {
    return this.turnState.canPlayHuman(this)
  }

  isComputerTurn(): boolean {
    return this.turnState.name === 'computerTurn'
  }

  isOver(): boolean {
    return this.turnState.name === 'gameOver'
  }

  /** Squares of the pieces the current player may move (the capture rule is applied). */
  movablePieces(): Position[] {
    if (!this.isHumanTurn()) return []
    const pieces: Position[] = []
    for (const move of legalMoves(this.state.board, this.state.turn)) {
      if (!pieces.some((pos) => samePosition(pos, move.from))) pieces.push(move.from)
    }
    return pieces
  }

  /** Legal moves of the piece on `from`, for the current player. */
  movesFrom(from: Position): Move[] {
    if (!this.isHumanTurn()) return []
    return legalMoves(this.state.board, this.state.turn).filter((move) => samePosition(move.from, from))
  }

  /** The move that takes the piece from `from` to `to`, or null if it is not allowed. */
  findMove(from: Position, to: Position): Move | null {
    return this.movesFrom(from).find((move) => samePosition(destination(move), to)) ?? null
  }

  canRequestHint(): boolean {
    return this.turnState.canRequestHint(this)
  }

  canUndo(): boolean {
    return this.turnState.canUndo(this)
  }

  // ----- Actions (each one is handled by the current state) -----

  playHuman(move: Move): void {
    this.turnState.playHuman(this, move)
  }

  /** Lets the computer play its move. Returns null when it is not the computer's turn. */
  playComputer(): Move | null {
    return this.turnState.playComputer(this)
  }

  requestHint(): Move | null {
    return this.turnState.requestHint(this)
  }

  /** Undoes the computer's answer and the player's last move. */
  undoLastTurn(): void {
    this.turnState.undo(this)
  }

  /** The player whose turn it is gives up the game. */
  resign(): void {
    this.turnState.resign(this)
  }

  /** What the end screen needs, or null while the game is not over. */
  outcome(): GameOutcome | null {
    if (!this.isOver()) return null
    const status =
      this.resignedColor !== null
        ? { kind: 'won' as const, winner: opponent(this.resignedColor) }
        : this.state.status
    if (status.kind === 'playing') return null
    return { settings: this.settings, status, result: this.buildResult(status.kind === 'won' && status.winner === HUMAN_COLOR) }
  }

  // ----- Observer pattern -----

  attach(observer: GameObserver): void {
    this.observers.add(observer)
  }

  detach(observer: GameObserver): void {
    this.observers.delete(observer)
  }

  /** Called by the Game after every move or undo. */
  update(event: GameEvent): void {
    this.changeState(this.stateForCurrentPosition())
    this.notify(event)
  }

  // ----- Used by the TurnState classes -----

  hasHistory(): boolean {
    return this.game.canUndo()
  }

  applyMove(move: Move): void {
    this.game.play(move)
  }

  applyComputerMove(): Move | null {
    const move = this.opponent.chooseMove(this.state)
    if (move) this.game.play(move)
    return move
  }

  computeHint(): Move | null {
    const move = this.hint.chooseMove(this.state)
    if (move) this.hints++
    return move
  }

  undoUntilHumanTurn(): void {
    this.game.undo()
    while (this.state.turn !== HUMAN_COLOR && this.game.canUndo()) this.game.undo()
    this.undos++
  }

  endByResignation(): void {
    this.resignedColor = this.state.turn
    this.changeState(new GameOverState())
    this.notify({ type: 'over', state: this.state })
  }

  // ----- Private helpers -----

  private changeState(next: TurnState): void {
    this.turnState = next
  }

  private stateForCurrentPosition(): TurnState {
    if (this.resignedColor !== null || this.state.status.kind !== 'playing') return new GameOverState()
    if (this.settings.mode === 'solo' && this.state.turn !== HUMAN_COLOR) return new ComputerTurnState()
    return new HumanTurnState()
  }

  private buildResult(won: boolean): GameResult | null {
    if (this.settings.mode !== 'solo') return null
    const pieces = this.state.board.count(HUMAN_COLOR)
    return {
      won,
      hintsUsed: this.hints,
      undosUsed: this.undos,
      piecesLeft: pieces.men + pieces.kings,
      level: this.factory.level,
      // The child plays first, so they played half of the moves, rounded up.
      moves: Math.ceil(this.state.moveCount / 2),
    }
  }

  private notify(event: GameEvent): void {
    for (const observer of [...this.observers]) observer.update(event)
  }
}