import type { Lesson } from './Exercise'

/** The four lessons of the tutorial, from the easiest to the hardest. */
export const LESSONS: readonly Lesson[] = [
    {
        title: 'Déplacer un pion',
        explanation: [
            'On joue seulement sur les cases foncées du damier.',
            "Un pion avance en diagonale, d'une case à la fois, et jamais vers l'arrière.",
        ],
        exercise: {
            instruction: 'Clique sur ton pion rouge, puis sur une case où il peut aller.',
            layout: [
                '........',
                '........',
                '........',
                '........',
                '........',
                '..d.....',
                '........',
                '........',
            ],
            goal: { kind: 'move' },
            success: 'Bravo ! Ton pion a avancé en diagonale.',
            retry: 'Essaie encore.',
        },
    },
    {
        title: 'Prendre une pièce',
        explanation: [
            'Quand une pièce adverse est juste devant ton pion et que la case derrière elle est libre, tu peux sauter par-dessus pour la prendre.',
            'Attention : si tu peux prendre, tu dois prendre ! Les autres pions ne peuvent pas bouger.',
        ],
        exercise: {
            instruction: 'Prends le pion blanc.',
            layout: [
                '........',
                '........',
                '........',
                '........',
                '...l....',
                '..d.....',
                '.....d..',
                '........',
            ],
            goal: { kind: 'capture', count: 1 },
            success: 'Super ! Tu as pris le pion blanc.',
            retry: "Ce n'est pas une prise. Essaie encore.",
        },
    },
    {
        title: 'La prise multiple',
        explanation: [
            'Après une prise, si ton pion peut encore sauter par-dessus une autre pièce, il continue dans le même coup.',
            "On peut ainsi prendre plusieurs pièces d'un seul coup !",
        ],
        exercise: {
            instruction: 'Trouve le pion qui peut prendre deux pièces en un seul coup.',
            layout: [
                '........',
                '........',
                '........',
                '....l...',
                '........',
                '..l...l.',
                '.d...d..',
                '........',
            ],
            goal: { kind: 'capture', count: 2 },
            success: "Génial ! Deux pièces d'un seul coup.",
            retry: 'Tu as pris une seule pièce. Recommence et cherche une prise double.',
        },
    },
    {
        title: 'Devenir une dame',
        explanation: [
            "Quand un pion arrive sur la dernière ligne, de l'autre côté du damier, il devient une dame. On le reconnaît à sa couronne ♛.",
            'Une dame peut avancer et reculer en diagonale. Elle est très forte !',
        ],
        exercise: {
            instruction: 'Amène ton pion sur la dernière ligne pour en faire une dame.',
            layout: [
                '........',
                '..d.....',
                '........',
                '........',
                '........',
                '........',
                '........',
                '........',
            ],
            goal: { kind: 'crown' },
            success: 'Bravo ! Ton pion est devenu une dame.',
            retry: 'Essaie encore.',
        },
    },
]