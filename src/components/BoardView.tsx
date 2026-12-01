import { Board } from '../engine/Board'
import { BOARD_SIZE, type Move, type Position, destination, samePosition } from '../engine/types'
import { BOARD_THEMES, type BoardTheme } from '../settings/Preferences'

interface BoardViewProps {
    board: Board
    selected: Position | null
    movable: readonly Position[]
    targets: readonly Position[]
    hint: Move | null
    lastMove: Move | null
    /** Shows the squares where the selected piece can go (option of the settings). */
    showTargets: boolean
    theme: BoardTheme
    onSquareClick: (position: Position) => void
}

const ROWS = Array.from({ length: BOARD_SIZE }, (_, index) => index)

function contains(list: readonly Position[], pos: Position): boolean {
    return list.some((item) => samePosition(item, pos))
}

/** Draws the 8×8 board. It only displays: every decision is taken by the game screen. */
export function BoardView({ board, selected, movable, targets, hint, lastMove, showTargets, theme, onSquareClick }: BoardViewProps) {
    const colors = BOARD_THEMES[theme]

    return (
        <div
            className={`grid aspect-square w-full max-w-[min(92vw,520px)] grid-cols-8 grid-rows-8 overflow-hidden rounded-lg border-4 shadow-lg ${colors.border}`}
            role="group"
            aria-label="Damier"
        >
            {ROWS.map((row) =>
                ROWS.map((col) => {
                    const pos = { row, col }
                    if (!Board.isPlayable(pos)) {
                        return <div key={`${row}-${col}`} className={colors.light} />
                    }

                    const piece = board.get(pos)
                    const isSelected = selected !== null && samePosition(selected, pos)
                    const isTarget = showTargets && contains(targets, pos)
                    const isHint = hint !== null && (samePosition(hint.from, pos) || samePosition(destination(hint), pos))
                    const isLastMove = lastMove !== null && (samePosition(lastMove.from, pos) || samePosition(destination(lastMove), pos))

                    const squareColor = isLastMove ? colors.lastMove : colors.dark
                    const ring = isSelected
                        ? 'ring-4 ring-inset ring-yellow-300'
                        : isHint
                            ? 'ring-4 ring-inset ring-sky-400'
                            : ''

                    return (
                        <button
                            key={`${row}-${col}`}
                            type="button"
                            onClick={() => onSquareClick(pos)}
                            className={`relative flex items-center justify-center ${squareColor} ${ring}`}
                            aria-label={`Case ligne ${row + 1}, colonne ${col + 1}`}
                        >
                            {piece && (
                                <span
                                    className={`flex aspect-square w-[78%] items-center justify-center rounded-full border-4 text-xl shadow-md sm:text-3xl ${piece.color === 'dark'
                                        ? 'border-red-900 bg-red-600 text-yellow-200'
                                        : 'border-stone-400 bg-stone-50 text-amber-600'
                                        } ${showTargets && contains(movable, pos) && !isSelected ? 'outline-2 outline-offset-2 outline-yellow-200/70' : ''}`}
                                >
                                    {piece.king ? '♛' : ''}
                                </span>
                            )}
                            {!piece && isTarget && <span className="h-1/3 w-1/3 rounded-full bg-yellow-300/80" />}
                        </button>
                    )
                }),
            )}
        </div>
    )
}