export type Color = 'dark' | 'light'

export interface Piece {
    readonly color: Color
    readonly king: boolean
}

export interface Position {
    readonly row: number
    readonly col: number
}

/**
 * A complete move for one turn. `path` lists every square the piece lands on,
 * so a multiple capture has several entries. `captured` lists the squares of
 * the pieces removed by the move (empty for a simple move).
 */
export interface Move {
    readonly from: Position
    readonly path: readonly Position[]
    readonly captured: readonly Position[]
}

export const BOARD_SIZE = 8

export function opponent(color: Color): Color {
    return color === 'dark' ? 'light' : 'dark'
}

export function samePosition(a: Position, b: Position): boolean {
    return a.row === b.row && a.col === b.col
}

export function destination(move: Move): Position {
    return move.path[move.path.length - 1]
}

export function isCapture(move: Move): boolean {
    return move.captured.length > 0
}