import type { ReactNode } from 'react'
import { Button } from '../components/Button'
import { ChoiceButton } from '../components/ChoiceButton'
import { BOARD_THEMES, type Preferences, THEME_NAMES } from '../settings/Preferences'
import { soundPlayerFor } from '../settings/sounds'

interface SettingsProps {
    preferences: Preferences
    onChange: (next: Preferences) => void
    onBack: () => void
}

/** Paramètres screen: every change is applied and saved right away, there is no "Save" button. */
export function Settings({ preferences, onChange, onBack }: SettingsProps) {
    function update(changes: Partial<Preferences>) {
        onChange({ ...preferences, ...changes })
    }

    function turnSound(on: boolean) {
        update({ sound: on })
        // A short sound so the child hears that it works.
        if (on) soundPlayerFor(true).play('move')
    }

    return (
        <main className="flex min-h-screen flex-col items-center gap-5 bg-amber-50 px-4 py-6">
            <h1 className="text-3xl font-bold text-emerald-800">Paramètres</h1>

            <div className="flex w-full max-w-md flex-col gap-4">
                <SettingCard title="Son">
                    <div className="flex gap-2">
                        <ChoiceButton selected={preferences.sound} onClick={() => turnSound(true)}>
                            Activé
                        </ChoiceButton>
                        <ChoiceButton selected={!preferences.sound} onClick={() => turnSound(false)}>
                            Désactivé
                        </ChoiceButton>
                    </div>
                </SettingCard>

                <SettingCard title="Couleur du damier">
                    <div className="grid grid-cols-3 gap-3">
                        {THEME_NAMES.map((name) => {
                            const colors = BOARD_THEMES[name]
                            const selected = preferences.theme === name
                            return (
                                <button
                                    key={name}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => update({ theme: name })}
                                    className={`flex flex-col items-center gap-2 rounded-xl border-2 p-2 font-semibold transition ${selected ? 'border-emerald-700 bg-emerald-50 text-emerald-900' : 'border-stone-200 bg-white text-stone-700'
                                        }`}
                                >
                                    <span className={`grid h-12 w-12 grid-cols-2 overflow-hidden rounded border-2 ${colors.border}`} aria-hidden="true">
                                        <span className={colors.light} />
                                        <span className={colors.dark} />
                                        <span className={colors.dark} />
                                        <span className={colors.light} />
                                    </span>
                                    {colors.label}
                                </button>
                            )
                        })}
                    </div>
                </SettingCard>

                <SettingCard title="Montrer les coups possibles">
                    <p className="mb-3 text-sm text-stone-600">Des points jaunes montrent où ton pion peut aller.</p>
                    <div className="flex gap-2">
                        <ChoiceButton selected={preferences.showMoves} onClick={() => update({ showMoves: true })}>
                            Oui
                        </ChoiceButton>
                        <ChoiceButton selected={!preferences.showMoves} onClick={() => update({ showMoves: false })}>
                            Non
                        </ChoiceButton>
                    </div>
                </SettingCard>

                <p className="text-center text-sm text-stone-500">Tes choix sont gardés sur cet appareil.</p>

                <Button onClick={onBack}>Retour au menu</Button>
            </div>
        </main>
    )
}

interface SettingCardProps {
    title: string
    children: ReactNode
}

function SettingCard({ title, children }: SettingCardProps) {
    return (
        <section className="rounded-2xl bg-white p-4 shadow">
            <h2 className="mb-3 text-lg font-semibold text-stone-800">{title}</h2>
            {children}
        </section>
    )
}