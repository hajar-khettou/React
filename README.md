# Médiathèque

Application React du TP final : un catalogue de livres avec recherche, filtres et pagination, la connexion des lecteurs, l'emprunt et le retour de livres, et une page d'administration pour ajouter un livre.

Technologies : React 19, TypeScript, Vite, TanStack Query, React Router, Zustand, Zod, React Hook Form, Tailwind CSS, shadcn/ui, Vitest, Testing Library et MSW.

## Prérequis

Node.js 22.12 ou plus récent.

## Installation

```bash
npm install
npm run db:reset
```

`npm run db:reset` crée `db.json` à partir de `db.seed.json`. Relancez cette commande pour remettre les données à zéro.

## Lancer l'application

Dans deux terminaux :

```bash
npm run api
npm run dev
```

L'API tourne sur http://localhost:3001 et l'application sur http://localhost:5173. Vite relaie les requêtes `/api` vers l'API.

Options de l'API :

```bash
npm run api -- --delay 1500
npm run api -- --jitter 2000
npm run api -- --file db-corrompu.json
```

## Comptes de test

| Compte               | Mot de passe | Rôle                                    |
| -------------------- | ------------ | --------------------------------------- |
| lea@mediatheque.fr   | lea          | Lectrice, déjà 3 emprunts               |
| tom@mediatheque.fr   | tom          | Lecteur, 2 emprunts                     |
| admin@mediatheque.fr | admin        | Administratrice, accès à `/admin`       |

## Pages

| URL                     | Contenu                                    |
| ----------------------- | ------------------------------------------ |
| `/catalogue`            | Catalogue, filtres et pagination dans l'URL |
| `/catalogue/:bookId`    | Fiche d'un livre, emprunt                  |
| `/login`                | Connexion                                  |
| `/emprunts`             | Mes emprunts, retour d'un livre (connecté) |
| `/admin`                | Ajout d'un livre (administrateur)          |

## Commandes

| Commande                               | Rôle                                         |
| -------------------------------------- | -------------------------------------------- |
| `npm run test:run`                     | Lance les tests une fois, sans API           |
| `npm test`                             | Lance les tests en mode surveillance         |
| `npm run typecheck`                    | Vérifie les types                            |
| `npm run lint`                         | Vérifie le code avec Oxlint                  |
| `npm run build`                        | Construit l'application dans `dist/`         |
| `node scripts/check-db.ts [fichier]`   | Valide les livres d'un fichier de données    |

## Organisation du code

```
src/
├─ app/        configuration : routeur, QueryClient, layout
├─ features/   un dossier par fonctionnalité : auth, books, loans, theme
├─ shared/     code commun : client HTTP, formatage, composants d'interface
└─ test/       serveur MSW et utilitaires de test
```

Chaque feature expose son API publique dans son `index.ts`. Le linter interdit d'importer les fichiers internes d'une autre feature, et interdit à `shared/` de dépendre d'une feature.

Les réponses aux questions du TP sont dans `REPONSES.pdf`.
