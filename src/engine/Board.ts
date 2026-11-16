import { BOARD_SIZE, type Color, type Piece, type Position } from './types'

type Cell = Piece | null

const SYMBOLS: Record<string, Cell> = {
    '.': null,
    d: { color: 'dark', king: false },
    D: { color: 'dark', king: true },
    l: { color: 'light', king: false },
    L: { color: 'light', king: true },
}

/**
 * Immutable 8 x 8 checkers board. Row 0 is the top of the screen.
 * Dark pieces start at the bottom and move up; light pieces start at the top.
 * Only the dark squares, where (row + col) is odd, are used.
 */
export class Board {
    private readonly cells: readonly Cell[]

    private constructor(cells: readonly Cell[]) {
        this.cells = cells
    }

    static initial(): Board {
        const cells = new Array<Cell>(BOARD_SIZE * BOARD_SIZE).fill(null)
        for (let row = 0; row < BOARD_SIZE; row++) {
            for (let col = 0; col < BOARD_SIZE; col++) {
                if (!Board.isPlayable({ row, col })) continue
                if (row < 3) cells[row * BOARD_SIZE + col] = SYMBOLS.l
                if (row > 4) cells[row * BOARD_SIZE + col] = SYMBOLS.d
            }
        }
        return new Board(cells)
    }

    /**
     * Builds a board from 8 strings of 8 characters, mostly used by tests.
     * '.' empty, 'd' dark man, 'D' dark king, 'l' light man, 'L' light king.
     */
    static fromLayout(rows: readonly string[]): Board {
        if (rows.length !== BOARD_SIZE) throw new Error('Layout must have 8 rows')
        const cells: Cell[] = []
        rows.forEach((line, row) => {
            if (line.length !== BOARD_SIZE) throw new Error(`Row ${row} must have 8 squares`)
            for (let col = 0; col < BOARD_SIZE; col++) {
                const symbol = line[col]
                if (!(symbol in SYMBOLS)) throw new Error(`Unknown symbol "${symbol}"`)
                const cell = SYMBOLS[symbol]
                if (cell && !Board.isPlayable({ row, col })) {
                    throw new Error(`Piece on a light square at ${row},${col}`)
                }
                cells.push(cell)
            }
        })
        return new Board(cells)
    }

    static isInside(pos: Position): boolean {
        return pos.row >= 0 && pos.row < BOARD_SIZE && pos.col >= 0 && pos.col < BOARD_SIZE
    }

    static isPlayable(pos: Position): boolean {
        return Board.isInside(pos) && (pos.row + pos.col) % 2 === 1
    }

    get(pos: Position): Cell {
        if (!Board.isInside(pos)) return null
        return this.cells[pos.row * BOARD_SIZE + pos.col]
    }

    set(pos: Position, piece: Cell): Board {
        if (!Board.isInside(pos)) throw new Error(`Outside the board: ${pos.row},${pos.col}`)
        const next = [...this.cells]
        next[pos.row * BOARD_SIZE + pos.col] = piece
        return new Board(next)
    }

    positionsOf(color: Color): Position[] {
        const result: Position[] = []
        this.cells.forEach((cell, index) => {
            if (cell?.color === color) {
                result.push({ row: Math.floor(index / BOARD_SIZE), col: index % BOARD_SIZE })
            }
        })
        return result
    }

    count(color: Color): { men: number; kings: number } {
        let men = 0
        let kings = 0
        for (const cell of this.cells) {
            if (cell?.color !== color) continue
            if (cell.king) kings++
            else men++
        }
        return { men, kings }
    }

    toLayout(): string[] {
        const rows: string[] = []
        for (let row = 0; row < BOARD_SIZE; row++) {
            let line = ''
            for (let col = 0; col < BOARD_SIZE; col++) {
                const cell = this.get({ row, col })
                if (!cell) line += '.'
                else if (cell.color === 'dark') line += cell.king ? 'D' : 'd'
                else line += cell.king ? 'L' : 'l'
            }
            rows.push(line)
        }
        return rows
    }
}