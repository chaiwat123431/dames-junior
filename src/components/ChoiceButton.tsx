import type { ReactNode } from 'react'

interface ChoiceButtonProps {
    children: ReactNode
    selected: boolean
    onClick: () => void
}

/** Button in a group of choices (mode, difficulty...): the selected one is filled. */
export function ChoiceButton({ children, selected, onClick }: ChoiceButtonProps) {
    const colors = selected
        ? 'border-emerald-700 bg-emerald-700 text-white'
        : 'border-emerald-700 bg-white text-emerald-800 hover:bg-emerald-50'

    return (
        <button
            type="button"
            aria-pressed={selected}
            onClick={onClick}
            className={`flex-1 rounded-xl border-2 px-4 py-2 font-semibold transition ${colors}`}
        >
            {children}
        </button>
    )
}