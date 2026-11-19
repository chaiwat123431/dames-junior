import type { Board } from '../engine/Board'
import { BOARD_SIZE, type Color, opponent } from '../engine/types'

/**
 * Strategy pattern (second use): the minimax search asks an Evaluator how good
 * a position is. The simple evaluator below is delivered with the game; the
 * optional learned evaluator from our phase 1 report would implement the same interface.
 */
export interface Evaluator {
    /** Positive when the position is good for `player`, negative when it is bad. */
    evaluate(board: Board, player: Color): number
}

export const MAN_VALUE = 100
export const KING_VALUE = 160
const ADVANCE_BONUS = 3
const CENTER_BONUS = 2

export class MaterialEvaluator implements Evaluator {
    evaluate(board: Board, player: Color): number {
        return this.score(board, player) - this.score(board, opponent(player))
    }

    private score(board: Board, color: Color): number {
        let total = 0
        for (const pos of board.positionsOf(color)) {
            const piece = board.get(pos)!
            if (piece.king) {
                total += KING_VALUE
            } else {
                // A man is worth a little more when it gets closer to becoming a king.
                const rowsAdvanced = color === 'dark' ? BOARD_SIZE - 1 - pos.row : pos.row
                total += MAN_VALUE + rowsAdvanced * ADVANCE_BONUS
            }
            const inCenter = pos.row >= 2 && pos.row <= 5 && pos.col >= 2 && pos.col <= 5
            if (inCenter) total += CENTER_BONUS
        }
        return total
    }
}