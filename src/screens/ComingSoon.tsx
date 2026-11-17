import { Button } from '../components/Button'

interface ComingSoonProps {
  title: string
  onBack: () => void
}

/** Temporary screen shown until the real screen is built. */
export function ComingSoon({ title, onBack }: ComingSoonProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-amber-50 px-4">
      <h1 className="text-3xl font-bold text-emerald-800">{title}</h1>
      <p className="text-stone-600">Cet écran arrive bientôt.</p>
      <div className="w-full max-w-xs">
        <Button onClick={onBack}>Retour au menu</Button>
      </div>
    </main>
  )
}