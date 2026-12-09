# CLAUDE.md — Règles du projet

Site de référence sur les guidelines d'accessibilité mobile (iOS, Android, WCAG 2.2).
Stack : React + Vite + Tailwind CSS v4 + React Router. Contenu dans `src/content/fiches/*.json`.

Un site sur l'accessibilité **doit être exemplaire**. Les règles ci-dessous sont **non négociables** :
tout code qui ne les respecte pas est considéré comme un bug.

---

## 1. Conformité visée : WCAG 2.2 niveau AA

Chaque composant, page ou modification doit respecter WCAG 2.2 AA. En cas de doute, choisir l'option la plus accessible.

## 2. HTML sémantique uniquement

- Utiliser l'élément natif adapté : `<button>` pour une action, `<a href>` pour une navigation,
  `<nav>`, `<main>`, `<header>`, `<footer>`, `<aside>`, `<section>`, `<article>`, `<ul>/<ol>`, `<table>`,
  `<fieldset>/<legend>`, `<label>`, `<details>/<summary>`, `<output>`.
- **Interdit** : `<div onClick>`, `<span onClick>`, `<a>` sans `href`, `<a href="#">` utilisé comme bouton.
- Un seul `<main>` par page, identifié par `id="contenu"` (cible du lien d'évitement).
- Langue déclarée (`<html lang="fr">`) ; tout passage dans une autre langue porte un attribut `lang`.
- Tableaux de données : `<caption>`, `<th scope="col">` et `<th scope="row">`. Jamais de tableau pour la mise en page.
- Chaque champ de formulaire a un `<label>` associé. Les groupes (radios, cases à cocher) sont dans un `<fieldset>` avec `<legend>`.
- Les images informatives ont un `alt` pertinent ; les images et icônes décoratives ont `alt=""` ou `aria-hidden="true"` (SVG).

## 3. Hiérarchie de titres stricte

- **Un seul `<h1>` par page**, qui décrit le contenu principal de la page.
- Aucun saut de niveau : un `<h3>` doit toujours suivre un `<h2>`, etc.
- Le niveau d'un titre reflète la structure, jamais le style visuel souhaité (le style se gère en CSS).
- Pas de titre dans le header ou la barre latérale qui viendrait avant le `<h1>` (utiliser `<legend>` ou un libellé de `nav`).
- `document.title` est mis à jour à chaque changement de page : `"<Titre de la page> — Guidelines a11y mobile"`.

## 4. Navigation clavier complète

- Tout ce qui est utilisable à la souris l'est au clavier (Tab, Maj+Tab, Entrée, Espace, flèches pour les radios).
- L'ordre de tabulation suit l'ordre visuel et logique du DOM. **Interdit** : `tabIndex` > 0.
- `tabIndex={0}` uniquement pour une zone défilante qui doit être atteignable (avec un nom accessible).
- `tabIndex={-1}` uniquement pour recevoir le focus par programme (ex. le `<h1>` après un changement de route).
- Lien d'évitement « Aller au contenu » en premier élément focusable, visible au focus.
- Après une navigation client (SPA), déplacer le focus sur le `<h1>` de la nouvelle page.
- Aucun piège au clavier.

## 5. Focus visible : `:focus-visible`

- **Ne jamais** supprimer l'indicateur de focus (`outline: none` sans remplacement est interdit).
- Style global : `outline: 3px solid` couleur `blue-700` (#1d4ed8) avec `outline-offset: 2px`, appliqué via `:focus-visible`.
- L'indicateur doit avoir un contraste ≥ 3:1 avec le fond adjacent et ne jamais être masqué par un autre élément
  (WCAG 2.4.11 Focus Not Obscured).

## 6. Contrastes

- Texte normal : **≥ 4.5:1**. Texte large (≥ 24 px, ou ≥ 18.66 px gras) : ≥ 3:1 — mais viser 4.5:1 partout.
- Composants d'interface et éléments graphiques porteurs de sens (bordures de champs, icônes, focus, états) : **≥ 3:1**.
- Palette autorisée pour le texte sur fond blanc / `slate-50` : `slate-900`, `slate-800`, `slate-700`, `slate-600`,
  `blue-700`/`blue-800` (liens), `green-800`/`green-900`, `red-700`/`red-800`.
  **Interdit pour du texte** : `slate-400`, `slate-300`, `gray-400` et toute teinte plus claire.
- Toute nouvelle couleur doit être vérifiée (ex. WebAIM Contrast Checker) avant d'être ajoutée.
- L'information n'est **jamais** portée par la couleur seule (ajouter texte, icône, forme ou graisse).

## 7. Mouvement : `prefers-reduced-motion`

- Toute animation ou transition est désactivée ou réduite sous `@media (prefers-reduced-motion: reduce)`
  (règle globale dans `src/index.css` ; en Tailwind, utiliser `motion-safe:` pour les animations).
- `scroll-behavior: smooth` uniquement sous `prefers-reduced-motion: no-preference`.
- Pas de contenu qui clignote plus de 3 fois par seconde, pas de lecture automatique.

## 8. ARIA : uniquement si nécessaire

- **Première règle d'ARIA** : si un élément HTML natif fait le travail, ne pas utiliser ARIA.
- Interdit : `role="button"` sur un `<div>`, `aria-label` qui duplique le texte visible, `role="navigation"` sur `<nav>`,
  `aria-hidden="true"` sur un élément focusable.
- Autorisé quand justifié :
  - `aria-label` pour distinguer plusieurs `<nav>` / régions ;
  - `aria-current="page"` (fourni automatiquement par `NavLink`) ;
  - `aria-hidden="true"` sur les icônes SVG décoratives ;
  - `role="region"` + `aria-labelledby` sur une zone défilante focusable ;
  - `aria-describedby` pour lier une aide à un champ.
- Préférer `<output>` (live region native) pour annoncer un résultat de filtre.

## 9. Responsive, zoom et cibles

- Fonctionnel jusqu'à 320 px de large et à 400 % de zoom sans défilement horizontal de la page (WCAG 1.4.10).
- Unités relatives (`rem`) pour les tailles de texte ; ne jamais bloquer le zoom (`user-scalable=no` interdit).
- Cibles interactives ≥ 24 × 24 px (WCAG 2.5.8) ; viser 44 × 44 px pour les contrôles principaux.

## 10. Checklist avant chaque commit

- [ ] Parcours complet au clavier, focus toujours visible et dans un ordre logique
- [ ] Un seul `<h1>`, aucun saut de niveau de titre
- [ ] Contrastes vérifiés (4.5:1 texte, 3:1 UI)
- [ ] Testé avec `prefers-reduced-motion: reduce`
- [ ] Aucun ARIA superflu ; HTML natif en priorité
- [ ] Test lecteur d'écran (VoiceOver macOS) sur les pages modifiées
- [ ] `npm run build` sans erreur

---

## Ajouter une fiche

1. Créer `src/content/fiches/<slug>.json` en suivant le format de `zones-tactiles.json`.
2. Elle apparaît automatiquement dans la navigation (chargement via `import.meta.glob`).
3. Types de sections disponibles : `text`, `table`, `dosdonts`, `checklist`, `references`.
4. Niveaux de titres : le titre de la fiche est le `<h1>`, chaque section est un `<h2>`, les sous-blocs sont des `<h3>`.
