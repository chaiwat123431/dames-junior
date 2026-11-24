import { MAX_STARS } from '../scoring/score'

interface StarRatingProps {
    stars: number
}

/** Shows the stars won, for example ★★☆ for two stars out of three. */
export function StarRating({ stars }: StarRatingProps) {
    const slots = Array.from({ length: MAX_STARS }, (_, index) => index < stars)

    return (
        <p className="flex justify-center gap-2 text-5xl" aria-label={`${stars} étoile${stars > 1 ? 's' : ''} sur ${MAX_STARS}`}>
            {slots.map((filled, index) => (
                <span key={index} aria-hidden="true" className={filled ? 'text-amber-400' : 'text-stone-300'}>
                    ★
                </span>
            ))}
        </p>
    )
}