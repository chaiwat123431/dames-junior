import { Board } from './Board'
import { BOARD_SIZE, type Color, type Move, type Piece, type Position, destination } from './types'

type Direction = readonly [number, number]

const UP: readonly Direction[] = [[-1, -1], [-1, 1]]
const DOWN: readonly Direction[] = [[1, -1], [1, 1]]
const ALL: readonly Direction[] = [...UP, ...DOWN]

function directionsFor(piece: Piece): readonly Direction[] {
    if (piece.king) return ALL
    return piece.color === 'dark' ? UP : DOWN
}

export function promotionRow(color: Color): number {
    return color === 'dark' ? 0 : BOARD_SIZE - 1
}

function reachesPromotion(piece: Piece, pos: Position): boolean {
    return !piece.king && pos.row === promotionRow(piece.color)
}

function simpleMovesFrom(board: Board, from: Position, piece: Piece): Move[] {
    const moves: Move[] = []
    for (const [dr, dc] of directionsFor(piece)) {
        const to = { row: from.row + dr, col: from.col + dc }
        if (Board.isInside(to) && board.get(to) === null) {
            moves.push({ from, path: [to], captured: [] })
        }
    }
    return moves
}

/**
 * Explores every capture sequence starting at `current`. A sequence must be
 * continued while another capture is possible, so only complete sequences
 * are returned. A man that is crowned during a capture stops there (WCDF 1.19).
 */
function captureSequencesFrom(
    board: Board,
    origin: Position,
    current: Position,
    piece: Piece,
    path: Position[],
    captured: Position[],
): Move[] {
    const sequences: Move[] = []
    for (const [dr, dc] of directionsFor(piece)) {
        const over = { row: current.row + dr, col: current.col + dc }
        const landing = { row: current.row + 2 * dr, col: current.col + 2 * dc }
        const target = board.get(over)
        if (!Board.isInside(landing) || board.get(landing) !== null) continue
        if (!target || target.color === piece.color) continue

        const nextBoard = board.set(current, null).set(over, null).set(landing, piece)
        const nextPath = [...path, landing]
        const nextCaptured = [...captured, over]

        if (reachesPromotion(piece, landing)) {
            sequences.push({ from: origin, path: nextPath, captured: nextCaptured })
            continue
        }
        const longer = captureSequencesFrom(nextBoard, origin, landing, piece, nextPath, nextCaptured)
        if (longer.length > 0) sequences.push(...longer)
        else sequences.push({ from: origin, path: nextPath, captured: nextCaptured })
    }
    return sequences
}

export function capturesFrom(board: Board, from: Position): Move[] {
    const piece = board.get(from)
    if (!piece) return []
    return captureSequencesFrom(board, from, from, piece, [], [])
}

/**
 * Every legal move for `color`. Capturing is compulsory: when at least one
 * capture exists, simple moves are not allowed. The player may choose any
 * capture sequence, not necessarily the longest one.
 */
export function legalMoves(board: Board, color: Color): Move[] {
    const positions = board.positionsOf(color)
    const captures = positions.flatMap((pos) => capturesFrom(board, pos))
    if (captures.length > 0) return captures
    return positions.flatMap((pos) => simpleMovesFrom(board, pos, board.get(pos)!))
}

export function legalMovesFrom(board: Board, color: Color, from: Position): Move[] {
    return legalMoves(board, color).filter((m) => m.from.row === from.row && m.from.col === from.col)
}

export function promotes(board: Board, move: Move): boolean {
    const piece = board.get(move.from)
    return piece !== null && reachesPromotion(piece, destination(move))
}

/** Applies a move without checking that it is legal. */
export function applyMove(board: Board, move: Move): Board {
    const piece = board.get(move.from)
    if (!piece) throw new Error(`No piece at ${move.from.row},${move.from.col}`)
    const to = destination(move)
    const finalPiece: Piece = reachesPromotion(piece, to) ? { color: piece.color, king: true } : piece
    let next = board.set(move.from, null)
    for (const pos of move.captured) next = next.set(pos, null)
    return next.set(to, finalPiece)
}