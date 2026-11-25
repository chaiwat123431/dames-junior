import type { Board } from '../engine/Board'
import { legalMoves } from '../engine/rules'
import { type Color, type Move, type Position, isCapture, samePosition } from '../engine/types'
import type { GameController } from './GameController'
import type { GameSettings } from './GameSettings'

/** What a click on a square of the board should do. */
export type ClickResult =
    | { readonly kind: 'select'; readonly position: Position }
    | { readonly kind: 'play'; readonly move: Move }
    | { readonly kind: 'clear' }
    | { readonly kind: 'ignore' }

export const COLOR_LABEL: Record<Color, string> = {
    dark: 'pions rouges',
    light: 'pions blancs',
}

/**
 * Decides what a click on a square does. This logic is kept out of the React
 * component so it can be tested without drawing the screen.
 */
export function clickSquare(controller: GameController, selected: Position | null, clicked: Position): ClickResult {
    if (!controller.isHumanTurn()) return { kind: 'ignore' }

    if (controller.movablePieces().some((pos) => samePosition(pos, clicked))) {
        // A second click on the selected piece unselects it.
        if (selected && samePosition(selected, clicked)) return { kind: 'clear' }
        return { kind: 'select', position: clicked }
    }

    if (selected) {
        const move = controller.findMove(selected, clicked)
        if (move) return { kind: 'play', move }
    }
    return { kind: 'clear' }
}

/** Dark pieces belong to the first player, light pieces to the second. */
export function playerName(settings: GameSettings, color: Color): string {
    return color === 'dark' ? settings.playerNames[0] : settings.playerNames[1]
}

/** True when the player whose turn it is has to capture (the capture is compulsory). */
export function mustCapture(controller: GameController): boolean {
    if (!controller.isHumanTurn()) return false
    return legalMoves(controller.state.board, controller.state.turn).some(isCapture)
}

/** Sentence shown above the board. */
export function turnMessage(controller: GameController): string {
    if (controller.isOver()) return 'Partie terminée !'
    if (controller.isComputerTurn()) return "L'ordinateur réfléchit…"

    const turn = controller.state.turn
    const name = playerName(controller.settings, turn)
    if (controller.settings.mode === 'solo') return `À toi de jouer, ${name} !`
    return `Au tour de ${name} (${COLOR_LABEL[turn]})`
}

export function piecesLeft(board: Board, color: Color): number {
    const { men, kings } = board.count(color)
    return men + kings
}