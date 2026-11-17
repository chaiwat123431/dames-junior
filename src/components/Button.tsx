import type { ReactNode } from 'react'

interface ButtonProps {
  children: ReactNode
  onClick: () => void
  variant?: 'primary' | 'secondary'
  disabled?: boolean
}

/** Large rounded button used on every screen, easy to press for a child. */
export function Button({ children, onClick, variant = 'secondary', disabled = false }: ButtonProps) {
  const colors =
    variant === 'primary'
      ? 'border-2 border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-600'
      : 'border-2 border-emerald-700 bg-white text-emerald-800 hover:bg-emerald-50'

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-full px-6 py-3 text-lg font-semibold shadow transition disabled:cursor-not-allowed disabled:opacity-50 ${colors}`}
    >
      {children}
    </button>
  )
}