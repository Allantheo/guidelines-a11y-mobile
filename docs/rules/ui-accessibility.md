# App accessibility rules (UI / design changes)

Read this file before any UI or design change. Run the responsive and 200% text check (end of this file) on the pages you changed.

## 6. The app itself must be accessible

The app teaches accessibility, so it must pass what it teaches:

- Semantic HTML first (landmarks, real `<button>`, `<a>`, headings in logical order); ARIA only where native semantics are not enough.
- Fully usable with keyboard alone and with screen readers (VoiceOver, NVDA, TalkBack on mobile browsers), with a visible focus indicator and logical focus order.
- Focus management on route changes, dialogs and language switch (focus moves to the new page heading; dialogs trap and restore focus).
- Text resizable to 200% and content reflows at 320 CSS px width without horizontal scrolling.
- Text and UI contrast meet WCAG AA at minimum.
- Pointer targets large enough for touch use on mobile browsers.
- No information conveyed by color alone. Respects `prefers-reduced-motion`.
- Annotation overlays must be readable by screen readers too (each marker exposes its legend text).
- View and platform selectors are native radio groups; the platform comes first, and below 768 px the view is a native `<select>`. Each invisible radio covers its whole label. VoiceOver on iOS makes one stop per option: the visible legend and option texts are `aria-hidden` and give the names through `aria-labelledby` (the catalog category chips follow the same rule, with their count in the name). Changing platform or view keeps focus on the control and announces the result through a polite live region; links to an item hidden by the current view switch to the All view and land on the item.
- Live demos and mockup markers are fully operable by keyboard; a control that disappears after use returns focus to a sensible element.
- Grouping: a card with one action is one link whose name covers its content (catalog tiles, the "Need advice?" card); decorative icons, numbers and badge glyphs are `aria-hidden`. A card with several actions is never wrapped in a link: text first, controls after, and each repeated control ("Sources (n)", "Details", "Why?", "Conflict between sources") keeps its visible label first, followed by a short context, "<section or item title>, <n>" ("Details: Don't, 2", "Sources : Erreurs fréquentes, 3 (2)"), with the language's colon spacing (`ItemScope` / `ContextLabel` in `data-ui.jsx`). Ordered steps use `ol` (The essentials, Testing checklist), other item lists `ul`.
- Language: `<html lang>` matches the active language, and any passage in the other language (for example an English source quote shown in the French UI) carries its own `lang` attribute.

## 10. UI implementation rules (project-specific, WCAG 2.2 AA)

These rules make section 6 concrete for this codebase. Code that breaks them is a bug.

- **Semantics**: native elements only (`<button>` for actions, `<a href>` for navigation, `<nav>`, `<main id="contenu">`, `<aside>`, `<section>`, `<table>` with `<caption>` and `<th scope>`, `<fieldset>/<legend>`, `<label>`, `<output>`). Forbidden: `<div onClick>`, `<span onClick>`, `<a>` without `href`, `<a href="#">` used as a button.
- **Headings**: exactly one `<h1>` per page; no skipped levels; no heading in the header or sidebar before the `<h1>` (use `<legend>` or a `nav` label). `document.title` is updated on every route: `"<Page title> — <site name>"`.
- **Keyboard**: everything reachable and operable by keyboard; DOM order = visual order; `tabIndex` > 0 forbidden; `tabIndex={0}` only for named scrollable regions; `tabIndex={-1}` only for programmatic focus targets (the `<h1>` after navigation, and section headings and items that are anchor targets). A "skip to content" link is the first focusable element.
- **Focus indicator**: global `:focus-visible` style, `outline: 3px solid` blue-700 (#1d4ed8), `outline-offset: 2px`. Never remove an outline without an equivalent replacement. Focus must not be hidden by the sticky header (`scroll-padding-top`).
- **Contrast**: text ≥ 4.5:1, UI components and meaningful graphics ≥ 3:1. Design tokens (defined in `src/index.css`, measured on cream #F4F6F8, white and glow #E7EEF0): text `ink` #14181F (≥ 15:1), `muted` #545F6E (≥ 5.5:1; the lightest allowed text colour), `danger` #B42318 and `ok` #1E6B3A (≥ 5.4:1). `accent` #0A5C63 is a fill, always with `on-accent` white text (7.7:1); colour is never the only indicator of a state: selection and current page also use a border, a shape or a text cue. Input and control borders use `line-strong` #76818F (≥ 3.3:1). `line` #DDE3E9 is decorative only. Check every new colour before adding it.
- **Motion**: global `prefers-reduced-motion: reduce` rule in `src/index.css`; use Tailwind `motion-safe:` for animations; smooth scrolling only under `no-preference`.
- **ARIA**: first rule of ARIA. Allowed when justified: `aria-label` to tell several `<nav>`s apart, `aria-current` (from `NavLink`), `aria-hidden="true"` on decorative SVGs, `role="region"` + `aria-labelledby` on a focusable scroll container, `aria-describedby`, `aria-live` on `<output>`, and `aria-labelledby` + `aria-hidden` on the visible legend and option texts of radio groups (one VoiceOver stop per option on iOS). The home link carries an `aria-label` that starts with the visible site name, because that name is hidden when the header is too narrow. Forbidden: redundant roles (`role="navigation"` on `<nav>`), `aria-label` duplicating visible text, `aria-hidden` on focusable elements.
- **Targets and zoom**: interactive targets ≥ 24 × 24 CSS px, 44 × 44 for primary controls (`min-h-11`); `rem` font sizes; never block zoom.

Pre-commit checklist: keyboard walk-through, single `<h1>` and heading order, contrast, `prefers-reduced-motion`, no superfluous ARIA, VoiceOver pass on changed pages, `npm run build` passes.

## Responsive and 200% text check

`npm run check:reflow` (script `scripts/check-reflow.mjs`) checks WCAG 1.4.10 and 1.4.4: it loads pages in English and French at 320, 390, 768 and 1280 px, and at 320, 390 and 768 px with text at 200%, and fails on horizontal scrolling or clipped text / controls.
Usage: start `npm run dev` in another terminal, then `npm run check:reflow [-- <base-url>]`. Edit `PAGES` in the script to limit it to the pages you changed. Needs Chrome (`CHROME=<path>` if not in the default macOS location).
