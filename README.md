# Guidelines a11y mobile

Fiches d'accessibilité mobile (iOS, Android, WCAG 2.2). React + Vite + Tailwind CSS v4.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Ajouter une fiche

Créez `src/content/fiches/<slug>.json` (copiez `zones-tactiles.json`). Elle apparaît
automatiquement dans la navigation. Champs principaux :

| Champ       | Rôle                                              |
|-------------|---------------------------------------------------|
| `slug`      | URL : `/fiches/<slug>`                            |
| `title`     | Titre (h1) de la fiche                            |
| `summary`   | Résumé affiché sous le titre et sur l'accueil     |
| `platforms` | `["ios", "android", "wcag"]` — utilisé par le filtre |
| `order`     | Ordre dans la navigation                          |
| `updated`   | Date `AAAA-MM-JJ`                                 |
| `sections`  | Liste de sections typées (voir ci-dessous)        |

Types de sections : `text` (`paragraphs`, `list`), `table` (`caption`, `columns`, `rows`,
première cellule = en-tête de ligne), `dosdonts` (`do`, `dont`), `checklist` (`intro`, `legend`, `items`),
`references` (`links` : `label`, `url`, `lang`). Mise en forme inline : `**gras**` et `` `code` ``.

Règles d'accessibilité du projet : voir [CLAUDE.md](CLAUDE.md).
