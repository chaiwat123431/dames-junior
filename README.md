# Dames Junior

Jeu de dames pour enfants de 6 à 12 ans, développé dans le cadre du projet de session du cours INF-1011 Génie logiciel (UQTR, automne 2026).

**Jouer en ligne : https://dames-junior.vercel.app**

<p align="center">
  <img src="docs/images/menu.png" alt="Menu principal" width="260">
  <img src="docs/images/partie.png" alt="Partie en cours" width="260">
</p>

## Fonctionnalités

- Partie contre l'ordinateur avec trois niveaux (Facile, Moyen, Difficile) ou à deux joueurs sur le même appareil
- Toutes les règles des dames anglaises : prise obligatoire, prises multiples, promotion en dame, partie nulle
- Indice et annulation de coup en mode un joueur
- Tutoriel en quatre leçons avec exercices
- Étoiles et pointage en fin de partie
- Tableau d'honneur partagé, enregistré dans une base de données PostgreSQL
- Paramètres : son, couleur du damier, affichage des coups possibles

## Technologies

TypeScript, React 19, Tailwind CSS 4, Vite 6, Vitest, fonctions serveur Vercel (Node.js) et PostgreSQL hébergé chez Neon.

## Lancer le projet

Il faut Node.js 22 ou plus récent.

```bash
npm install
npm run dev       # le jeu sur http://localhost:5173
npm test          # les 172 tests unitaires
npm run lint      # vérification du style
npm run build     # version finale dans dist/
```

En mode `dev`, le tableau d'honneur est gardé en mémoire, donc aucune base de données n'est nécessaire. Pour lancer le test qui utilise la vraie base de données (`npm run test:db`), copiez `.env.example` vers `.env` et ajoutez votre propre `DATABASE_URL`. Le schéma de la table se trouve dans `server/schema.sql`.

## Organisation du code

```
api/scores.ts      Point d'entrée de l'API (GET et POST /api/scores)
server/            Validation, limite de requêtes, accès à PostgreSQL
src/engine/        Règles du jeu : Board, rules, GameState, Game
src/ai/            Adversaire : minimax, niveaux, fabriques
src/scoring/       Étoiles, pointage, services du tableau d'honneur
src/game/          GameController et ses états
src/tutorial/      Leçons et vérification des exercices
src/leaderboard/   Rangs et affichage du tableau d'honneur
src/settings/      Préférences et sons
src/components/    Composants réutilisables (BoardView, Button...)
src/screens/       Les écrans du jeu
```

La logique du jeu ne dépend pas de React, ce qui permet de la tester sans interface. Chaque fichier de logique a son fichier `.test.ts` à côté de lui.

## Patrons de conception

| Patron | Où le trouver |
| --- | --- |
| Stratégie | `src/ai/MoveStrategy.ts` (niveaux de l'adversaire), `src/ai/Evaluator.ts`, `src/settings/sounds.ts` |
| Observateur | `src/engine/Game.ts` et `src/game/GameController.ts` |
| État | `src/game/TurnState.ts` |
| Fabrique | `src/ai/OpponentFactory.ts` |

Les détails, ainsi que les principes SOLID, sont expliqués dans le rapport de la phase 2.

## Équipe

| Membre | Contribution principale |
| --- | --- |
| Chaiwat Aikaew | Moteur de règles, adversaire, pointage, contrôleur de partie, API serveur et base de données, déploiement |
| Fadilatou Kabore | Écrans du jeu, damier, tutoriel, tableau d'honneur, paramètres et sons |

Chaque fonctionnalité a été développée dans sa propre branche puis fusionnée par pull request (voir l'onglet Pull requests). Depuis décembre, chaque pull request doit passer l'intégration continue (tests, lint et build) et être approuvée par l'autre membre avant d'être fusionnée.
