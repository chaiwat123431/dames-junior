import { NAME_MAX_LENGTH } from '../game/GameSettings'

interface NameInputProps {
    id: string
    label: string
    value: string
    error: string | null
    onChange: (value: string) => void
}

export function NameInput({ id, label, value, error, onChange }: NameInputProps) {
    return (
        <div className="flex flex-col gap-1">
            <label htmlFor={id} className="font-semibold text-stone-700">
                {label}
            </label>
            <input
                id={id}
                type="text"
                value={value}
                maxLength={NAME_MAX_LENGTH}
                autoComplete="off"
                onChange={(event) => onChange(event.target.value)}
                aria-invalid={error !== null}
                aria-describedby={error ? `${id}-error` : undefined}
                className="rounded-xl border-2 border-stone-300 px-4 py-2 text-lg focus:border-emerald-700 focus:outline-none"
            />
            {error && (
                <p id={`${id}-error`} className="text-sm text-red-700">
                    {error}
                </p>
            )}
        </div>
    )
}