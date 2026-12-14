# Approved sources

Only the sources and scopes listed here may be used. Fetch rules are in CLAUDE.md, section 2 ("Source acquisition"). Each source has an authority level, used in conflicts (see CLAUDE.md):

- **W3C**: official W3C guidance (informative notes).
- **Platform**: official documentation from the platform owner (Apple, Google).
- **Practitioner**: third-party practitioner references (acceptance criteria, checklists).
- **Observed**: the project owner's own tests on real devices (source 16).
- **Interpreted** (FR: Interprété): a predicted screen reader announcement assembled by Claude from sources (screen reader output only, see CLAUDE.md §2). Never shown as Observed, never an owner decision. Observed always wins.

---

## 0. w3c-wcag22 — Web Content Accessibility Guidelines (WCAG) 2.2

- Authority: W3C (normative W3C Recommendation)
- URL: https://www.w3.org/TR/WCAG22/
- Scope: the whole document, a single page. Keep every heading, criterion number, title and level.
- Use: the reference for every criterion's number, official English title, level and normative text. WCAG2Mobile and WCAG2ICT explain how to apply it; they do not replace it.

## 1. w3c-wcag2mobile — Guidance on Applying WCAG 2.2 to Mobile Applications (WCAG2Mobile)

- Authority: W3C
- URL: https://www.w3.org/TR/wcag2mobile-22/
- Scope: the whole document, a single page. Save it as one Markdown file and keep every heading, including the success criterion numbers.
- Known limits:
  - Level AAA criteria are excluded by design.
  - Several criteria are marked "Placeholder" or "Work in Progress". For those criteria, cite only what is actually written: never treat a placeholder as guidance.
  - It is a draft note: record the version date shown in the document.

## 2. w3c-wcag2ict — Guidance on Applying WCAG 2 to Non-Web ICT (WCAG2ICT)

- Authority: W3C
- URL: https://www.w3.org/TR/wcag2ict-22/
- Scope: the whole document, a single page. Keep every heading and criterion number.
- Use: how each Level A / AA criterion applies to non-web software. Use it to fill criteria that WCAG2Mobile leaves as placeholders, and cite it as WCAG2ICT, not as mobile-specific guidance.
- Known limits: Level AAA is not covered. The document does not name mobile apps as such; do not claim it does.

## 3. apple-accessibility — Apple Developer Documentation: Accessibility

- Authority: Platform (iOS)
- Entry URL: https://developer.apple.com/documentation/accessibility (fetch as `.md`)
- Depth: entry page, plus 2 levels of child pages.
- In scope (follow these and their children):
  - /documentation/Accessibility/voiceover
  - /documentation/Accessibility/voice-control
  - /documentation/Accessibility/switch-control
  - /documentation/Accessibility/vision, /mobility, /cognitive, /hearing, /speech
  - /documentation/Accessibility/performing-accessibility-testing-for-your-app
  - /documentation/Accessibility/enhancing-the-accessibility-of-your-swiftui-app
  - /documentation/Accessibility/delivering_an_exceptional_accessibility_experience
  - /documentation/Accessibility/integrating-accessibility-into-your-app
  - /documentation/Accessibility/accessibility-inspector
  - /documentation/Accessibility/assistive-technologies
  - /documentation/SwiftUI/Accessibility-fundamentals
  - /documentation/UIKit/accessibility-for-uikit
- Out of scope: AppKit, Mac Catalyst, visionOS, watchOS, tvOS, WWDC Challenges, videos, sample-app downloads, App Store Connect help.
- Known limit: the entry page is a hub. Cite the child pages that state the facts.

## 4. apple-hig — Apple Human Interface Guidelines

- Authority: Platform (iOS design)
- Entry URL: https://developer.apple.com/design/human-interface-guidelines/getting-started
- Fetch: try the `.md` version of each page first. If it fails, log it in FETCH_LOG.md and add it to the manual list (see "Manual export" below). Do not scrape the JavaScript page.
- In scope:
  - /design/human-interface-guidelines/accessibility
  - /design/human-interface-guidelines/voiceover (if it exists)
  - the HIG pages for each component in the project's component list (buttons, text fields, toggles, tab bars, sheets / alerts / modality, lists and tables, images, typography / headers, progress indicators, notifications)
- Out of scope: macOS, visionOS, watchOS, tvOS, games, and any platform-specific page other than iOS / iPadOS.

## 5. magentaa11y — MagentaA11y (T-Mobile)

- Authority: Practitioner
- Site: https://www.magentaa11y.com/ — a JavaScript app: do not fetch it.
- Fetch instead: the open-source repository `https://github.com/tmobile/magentaA11y`. Clone it into a temporary folder outside the project (`git clone --depth 1`), then copy only the native iOS and Android component documentation found under `public/content/documentation/` into `./sources/magentaa11y/`. Record the commit hash in the file headers. Delete the temporary clone afterwards.
- Out of scope: web components, app code, tests, build files.
- Use: acceptance criteria and expected VoiceOver / TalkBack behavior per component. It is the only Android-specific source besides Material 3, so mark every Android claim that relies on it alone as `Practitioner` in the refs.

## 6. atomica11y — Atomic Accessibility: Accessible design

- Authority: Practitioner
- Entry URL: https://www.atomica11y.com/accessible-design/ (static HTML, fetch normally)
- Depth: entry page, plus 1 level of child pages under `/accessible-design/`.
- In scope: `/accessible-design/ios-view/`, `/accessible-design/android-view/`, and the component pages matching the project's component list (button, input-text, toggle-switch, tabs, dialog-modal, image, image-decorative, heading, alert, and similar).
- Out of scope: `/accessible-design/html/`, training, skills, book promotion pages.
- Known limit: pages are mostly checklists with little explanation. Cite the checklist item itself.

## 7. material3 — Material Design 3

- Authority: Platform (Android design)
- Site: https://m3.material.io/ — a JavaScript app with no readable content without a browser: do not fetch it.
- Acquisition: manual export by the user (see below).
- In scope: Foundations > Accessibility pages, and the accessibility section of each component page matching the project's component list.

## 8. va11ydette — La Va11ydette (Orange)

- Authority: Practitioner
- Site: https://la-va11ydette.orange.com/ — the audit grid is loaded with JavaScript: do not scrape the page.
- Fetch instead: the open-source repository `https://github.com/Orange-OpenSource/La-Va11ydette`. Clone it into a temporary folder outside the project (`git clone --depth 1`), find the checklist data files for **Android** and **iOS**, in **both French and English**, and copy only those into `./sources/va11ydette/`. Record the commit hash and the original file path in each file header. Delete the temporary clone afterwards. If the Android / iOS checklists cannot be found in the repository, log it in FETCH_LOG.md and ask the user.
- Out of scope: web checklists, other generic checklists (performance, security…), app code.
- Use: mobile audit criteria per WCAG criterion, with test procedures. It is bilingual: when it states the same criterion in French and English, cite the French version for `fr` fields and the English version for `en` fields.

## 9. local — The user's local corpus (`./sources/local/`)

- Origin: the user's folder "Source accessibilité", copied into `./sources/local/`.
- Approved: every file listed in `./sources/INDEX.md` under the local corpus. Excluded: duplicate split files and scraper scripts.
- Authority: set per file in INDEX.md, using the same levels (W3C, Platform, Practitioner). CVS Health, MagentaA11y, Orange and Atomic A11y copies are Practitioner.
- Language: use the actual language recorded in INDEX.md, not the file name. A file named `_fr` that is in English does not count as a French source.
- Known limits: the CVS Health Android files cover Android Views, not Jetpack Compose. A file whose content does not match its name is cited under its real content.
- Precedence: when a local copy and an online source in this file cover the same page, use the most recent one and record the retrieval dates of both.
- Git: `./sources/local/` is kept out of Git (third-party copies, large files).

## 10. android-dev — Android Developers: Accessibility (official)

- Authority: Platform (Android)
- Compose (priority):
  - https://developer.android.com/jetpack/compose/accessibility (overview, then its child pages: API defaults, semantics, traversal order, merging and clearing, inspect and debug)
  - https://developer.android.com/jetpack/compose/semantics
  - https://developer.android.com/codelabs/jetpack-compose-accessibility
- Views:
  - https://developer.android.com/guide/topics/ui/accessibility/apps
  - https://developer.android.com/guide/topics/ui/accessibility/principles
  - https://developer.android.com/guide/topics/ui/accessibility/views/principles-views
  - the other pages of the "Accessibility for Views" section (test your app, custom views)
- Depth: listed pages, plus 1 level of child pages inside `/jetpack/compose/accessibility` and `/guide/topics/ui/accessibility/`.
- Language: fetch the English version (`?hl=en`). Also fetch the French version (`?hl=fr`) when it exists, and record whether it is a human or machine translation if the page says so.
- Use: the reference for Android APIs (`contentDescription`, `stateDescription`, `Role`, `semantics`, `heading()`, `liveRegion`, `paneTitle`, `importantForAccessibility`, traversal order…), and for what Compose and Material components provide by default (system) versus what the developer must set.
- Always record whether a claim applies to Compose, to Views, or to both.

## 11. material-android — Material Components for Android (GitHub docs)

- Authority: Platform (Android, Material implementation)
- Source: `https://github.com/material-components/material-components-android`, folder `docs/components/`. Clone with `git clone --depth 1` into a temporary folder, copy only the component docs matching the project's component list into `./sources/material-android/`, record the commit hash, and delete the clone.
- Use: the accessibility section of each Material component (what is automatic, what the developer must label). This replaces Material 3 website pages where possible, since m3.material.io cannot be fetched.
- Known limit: these docs cover the Views-based Material library. Compose Material behavior comes from source 10.

## 12. talkback-help — Google Accessibility Help: TalkBack (official, user documentation)

- Authority: Platform (Android, assistive technology)
- Entry: https://support.google.com/accessibility/android/answer/6283677 (Get started on Android with TalkBack)
- In scope: "Use TalkBack gestures" (answer/6151827), "Navigate your device with TalkBack" (answer/6006598), TalkBack menus and reading controls, keyboard shortcuts.
- Language: English (`hl=en`) and French (`hl=fr`).
- Use: gestures, reading controls, custom actions menu, keyboard navigation — the "Navigation and focus" fields. Not a source for exact announcements of a given component.
- Known limit: behavior depends on device, Android version and TalkBack version. Record the TalkBack version the page refers to.

## 13. voiceover-guide — Apple iPhone User Guide: VoiceOver (official, user documentation)

- Authority: Platform (iOS, assistive technology)
- In scope: the VoiceOver chapter of the iPhone User Guide for the most recent iOS version: turn on and practice VoiceOver, learn VoiceOver gestures, operate iPhone with VoiceOver, control VoiceOver using the rotor, use VoiceOver with an external keyboard, use VoiceOver in apps.
- Language: English (`support.apple.com/guide/iphone/...`) and French (`support.apple.com/fr-ca/guide/iphone/...` or `/fr-fr/`).
- Use: gestures, rotor, keyboard and focus navigation. Not a source for exact announcements of a given component.
- Record the iOS version of each page.

## 14. w3c-wcag22-fr — WCAG 2.2, French authorized translation

- Authority: W3C (authorized translation; in case of dispute the English original prevails)
- URL: the current French authorized translation of WCAG 2.2 listed on w3.org (`https://www.w3.org/Translations/` — use the most recent WCAG22-fr version; the 2025-03-17 version is at https://www.w3.org/Translations/WCAG22-fr-20250317/). If a more recent version exists, use it and record its date.
- Use: the official French title and text of every criterion for `fr` fields. When this source covers a criterion, its French title replaces any translation and removes `needsReview` for that title.

## 15. orange-guidelines — Orange Digital Accessibility Guidelines (FR / EN)

- Authority: Practitioner
- Source: the repository `https://github.com/Orange-OpenSource/a11y-guidelines`. Clone with `git clone --depth 1` into a temporary folder and copy only the mobile content (iOS and Android: design, develop, test, audit) from both `src/en/` and `src/fr/` into `./sources/orange-guidelines/en/` and `/fr/`. Record the commit hash and delete the clone. Web content is out of scope.
- Published site (for reference only): https://a11y-guidelines.orange.com/
- Use: written in French and English by the same team — cite the French file for `fr` fields and the English file for `en` fields.
- Note: if the local corpus already holds an Orange copy, keep the most recent one and record both dates.

## 16. observed — Device test notes by the project owner

- Authority: Observed (first-hand tests on real devices; a separate level, shown as such in the UI)
- Location: `./sources/observed/<component-id>.md`, written by the user, never by Claude Code.
- Use: the ONLY source for the exact text spoken shown as tested; Interpreted predictions (source 17 and the research sources below) may fill `announcements` until an Observed note exists by VoiceOver and TalkBack (`exampleAnnouncement`, `onStateChange`), in English and French.
- Each note must state: device, OS version, screen reader version, device language, date, and the implementation tested (system component, UIKit / SwiftUI / Views / Compose).
- If no observed note exists for a component, `exampleAnnouncement` stays `NOT COVERED BY SOURCES`. Do not write announcements from other sources' examples unless the source presents them as actual output; even then, mark them `needsReview`.

Template for a note:

```markdown
# <component-id> — observed announcements

| Field | Value |
|---|---|
| Device | iPhone 15 / Pixel 8 |
| OS version | iOS 26.1 / Android 16 |
| Screen reader | VoiceOver / TalkBack 16.x |
| Device language | fr-CA / en-US |
| Date | 2026-12-10 |
| Implementation | SwiftUI Button / Compose Button |

## Focus arrives on the component
Spoken: "…"

## After activation / state change
Spoken: "…"

## Notes
- …
```

---

## 17. talkback-source — Google TalkBack source code

- Authority: Platform (Android, assistive technology — source code)
- URL: https://github.com/google/talkback (cloned with `--depth 1`, clone deleted after copy)
- Commit: 229212fdf5842191d0a93fc95d9ca1423b346866, commit date 2026-03-23, version name TfPu_release_16_2
- Copied to `./sources/talkback-source/` (17 files, each with commit, date and original path in its header): Role.java, role description and node description code, hints, content-change rule, gesture mapping, donottranslate.xml (defaults), strings_compositor.xml in values/ (EN), values-fr/ (FR) and values-fr-rCA/ (Canadian French, different wording).
- Use: exact vocabulary TalkBack can speak (role, state, hint words) in EN and FR, and how it is assembled. Screen reader output fields only.
- Known limit: Google publishes only some releases; the code can lag behind the TalkBack version on devices. Always state the commit date next to anything derived from it.

---

## 18. w3c-understanding-wcag22 — Understanding WCAG 2.2

- Authority: W3C (informative W3C document)
- URL: https://www.w3.org/WAI/WCAG22/Understanding/
- Scope: only the Understanding page of each criterion used by a published component (one file per page, `<slug>.md`). Not the index page, techniques or failures. Added 2026-12-13 with the 14 criteria used by `button`.
- Use: the "Intent" and "Benefits" of each criterion on the WCAG criterion pages. English only: no French translation of Understanding is in the sources, so every French text drawn from it is Claude's translation, marked as such in the data and the UI.

## Research sources — screen reader output

Scoped exception (CLAUDE.md §2): screen reader output only. Saved in `./sources/research/` (git-ignored). Retrieved 2026-12-10.

| File | Title | Author | Date | Authority |
|---|---|---|---|---|
| apple-techtalk-111433.md | Prepare your app for Accessibility Nutrition Labels (https://developer.apple.com/videos/play/tech-talks/111433/) | Apple | page metadata 2026-04-22 | Platform |
| apple-forums-770219.md | Accessibility Localization Questions (https://developer.apple.com/forums/thread/770219) | forum user; Apple DTS reply | Dec 2024 | Practitioner (WebFetch extract, needsReview) |
| apple-forums-736723.md | Can I enable … a subcomponent, when the parent container has been disabled? (https://developer.apple.com/forums/thread/736723) | forum user | Aug 2023 | Practitioner (WebFetch extract, needsReview) |
| fabernovel-accessibilite-ios-2017.md | L'accessibilité des applications iOS (https://www.fabernovel.com/contenu/laccessibilite-des-applications-ios) | Pierre Felgines | 2017-04-07 | Practitioner |
| disic-guide-lecteurs-ecran-button.md | Button - Guide sur les lecteurs d'écran (https://disic.github.io/guide-lecteurs_ecran/6-button.html) | DISIC | not stated | Practitioner (VoiceOver macOS, web) |

---

## Manual export

Some sources cannot be fetched automatically (Material 3, and any HIG page whose `.md` version fails). For these, the user saves the pages from a browser (Print > Save as PDF, or copy the text into a `.md` file) into `./sources/<source-id>/`, naming each file after the page and keeping the page URL in the file name or on the first line. List every page still needed in `./sources/MANUAL_TODO.md`.

## Not yet provided

- Exact screen reader announcements: none until the user adds notes under source 16.
