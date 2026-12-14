# Sources index

Updated 2026-12-09. Approved sources and their rules: `SOURCES.md`. Fetch details, skipped and failed URLs:
`FETCH_LOG.md`. Pages still to export by hand: `MANUAL_TODO.md`.

## How this index was built

This index is an **inventory** (CLAUDE.md §2, "Reading strategy"). It was built from file headers, page and file lists,
section headings and keyword counts. **No source was read in full to build it.** "Covers X" means that a page, section
or file is dedicated to X. It does not mean the content was checked. Before each component, the mapped sections are read
in full and every quote is checked word for word (CLAUDE.md §8.3).

Language is the **actual language of the body text**, checked from the content (served `lang` attribute, word
counts), never from the file name.

## Online sources (0–18)

All retrieved 2026-12-09. Each file starts with a header giving its title, URL or repository and commit, original path,
language and retrieval date.

| # | Folder | Source | Authority | Language | Files | Scope actually saved | Notes |
|---|---|---|---|---|---|---|---|
| 0 | `w3c-wcag22/` | WCAG 2.2, W3C Recommendation, 12 December 2024 | W3C | EN | 1 (4 181 lines) | Whole document | Reference for criterion number, title, level and normative text. |
| 1 | `w3c-wcag2mobile/` | WCAG2Mobile, W3C Group **Draft** Note, 6 May 2025 | W3C | EN | 1 (3 250 lines) | Whole document | Replaces the empty `local/wcag2mobile-22.md` (deleted). 56 criteria, A/AA only. **30 of them have only "Placeholder / Work in Progress" for mobile guidance**: 1.3.1, 1.3.3, 1.3.5, 1.4.3, 1.4.4, 1.4.10, 1.4.11, 1.4.13, 2.1.1, 2.1.2, 2.4.1–2.4.7, 2.4.11, 2.5.1, 2.5.2, 2.5.7, **2.5.8**, 3.1.1, 3.1.2, 3.2.1–3.2.4, 3.3.2, **4.1.2**. For those, the document only quotes WCAG and WCAG2ICT. Never cite it as mobile guidance there. |
| 2 | `w3c-wcag2ict/` | WCAG2ICT 2.2, W3C Group Note, 11 December 2025 | W3C | EN | 1 (4 474 lines) | Whole document | Fills the WCAG2Mobile placeholders. Cite as WCAG2ICT (non-web software), not as mobile-specific. |
| 3 | `apple-accessibility/` | Apple Developer Documentation (`.md` versions) | Platform (iOS) | EN | 715 | Accessibility hub; the in-scope articles (VoiceOver, Voice Control, Switch Control, vision / mobility / cognitive / hearing / speech, testing, Accessibility Inspector, assistive technologies, SwiftUI enhancement sample, exceptional-experience sample), each with 1 level of children; **SwiftUI Accessibility fundamentals** and **UIKit Accessibility for UIKit** (treated as their own entry points), each with 2 levels | Now includes the API pages: `accessibilityLabel`, `accessibilityTraits`, `accessibilityHint`, `accessibilityValue`, `isAccessibilityElement`, `accessibilityViewIsModal`, SwiftUI `accessibilityLabel(_:)`, `accessibilityAddTraits(_:)`, `accessibilityHeading(_:)`, `accessibilityElement(children:)`, and `UIButton`, `UISwitch`, `UITextField`, `UITabBar`, `UIProgressView`, `UIImageView`, `UIAlertAction`, `SwiftUI.Toggle`… Plus 6 **depth-3** symbol pages used by button: `UIAccessibilityTraits.button`, `.notEnabled`, `.selected`, and `UIAccessibilityElement.accessibilityHint`, `.accessibilityTraits`, `.isAccessibilityElement` (these have Discussion prose; the `objectivec__nsobject…` pages for the same properties are declaration-only stubs). Other trait constants are fetched only when a component uses them. Not reachable at +1 depth: SwiftUI `AccessibilityTraits` (`isButton`, `isSelected`). 1 in-scope page returns 404 (see MANUAL_TODO). |
| 4 | `apple-hig/` | Apple Human Interface Guidelines (`.md` versions) | Platform (iOS design) | EN | 17 | getting-started, accessibility, voiceover, buttons, text-fields, toggles, tab-bars, sheets, alerts, modality, lists-and-tables, image-views, images, typography, progress-indicators, notifications, managing-notifications | No HIG page for headings: `typography` is the closest. |
| 5 | `magentaa11y/` | MagentaA11y, repo `tmobile/magentaA11y` @ `f5132b4` | Practitioner | EN | 42 | `public/content/documentation/native/`: 27 controls, 3 notifications, 12 patterns | Supersedes `local/Magenta_A11y_Doc.md` (Aug 2026). Web and how-to-test docs skipped. |
| 6 | `atomica11y/` | Atomic A11y, *accessible design* | Practitioner | EN | 12 | index, ios-view, android-view, button, input-text, toggle-switch, tabs, dialog-modal, image, image-decorative, heading, alert | Design checklists. Different pages from the local `accessible-ios` / `accessible-android` copies, which remain useful. |
| 7 | `material3/` (not created) | Material Design 3 | Platform (Android design) | — | 0 | — | Manual export only. Mostly replaced by source 11; see MANUAL_TODO. |
| 8 | `va11ydette/` | La Va11ydette, repo `Orange-OpenSource/La-Va11ydette` @ `91d6268` | Practitioner | **FR and EN** (separate files) | 6 | `criteres-wcag-{ios,android}-{fr,en}`, `criteres-wcag-ios-issues-{fr,en}` (JSON kept verbatim inside a code fence) | Organized by theme (forms, headers, colours, text size, screen reader, keyboard / Switch, general navigation, multimedia…), each test mapped to WCAG. **FR and EN do not match exactly**: Android FR has 72 tests vs 69 EN (FR-only: testID-078, 079, 089); iOS FR has 72 vs 69 EN (FR-only: 073, 074, 078, 079, 089; EN-only: 062). |
| 10 | `android-dev/` | Android Developers, Accessibility | Platform (Android) | EN + **FR machine translation** | 22 EN + 22 FR | Compose: overview, api-defaults, semantics, traversal, merging-clearing, inspect-debug, testing, scalable-content, codelab. Views: apps, principles, principles-views, apps-views, custom-views, testing-views, service, additional resources | Main article body only. **Every French page is served as `lang="fr-x-mtfrom-en"` (machine translation)**: do not treat it as a French source for wording; cite EN. `/jetpack/compose/*` redirects to `/develop/ui/compose/accessibility/*`. Key APIs found: `contentDescription`, `stateDescription`, `Role.Button`, `Role.Switch`, `heading()`, `liveRegion`, `paneTitle`. Supersedes `local/android_dev_accessibility_fr.txt` (Aug 2026, mostly English). |
| 11 | `material-android/` | Material Components for Android, repo @ `67afef0` | Platform (Android, Material Views) | EN | 15 | `docs/components/`: Button (hub), CommonButton, IconButton, FloatingActionButton, ExtendedFloatingActionButton, TextField, Switch, Tabs, BottomNavigation, Dialog, BottomSheet, List, ProgressIndicator, LoadingIndicator, Snackbar | Views library only. All except Button, TextField and BottomSheet have a "Making … accessible" / "Accessibility" section. |
| 12 | `talkback-help/` | Google Accessibility Help, TalkBack | Platform (Android AT) | EN + FR | 5 EN + 5 FR | Get started (6283677), gestures (6151827), navigate (6006598), menus and reading controls (6007066), keyboard shortcuts (6110948) | Versions per page: 6283677 → 9.1; 6151827 → tables for 8.2 & lower and 9.1 & up; 6006598 → Android 7.0+, 9.1, 12.1 / 12.2 (text editing, sliders; the "swipe up or down" item-navigation sentence has no version); 6007066 → 9.1; 6110948 → 16.1 / 16.2 keymaps and 9.1. No page states a "current" version. 4 files (6151827, 6110948, EN + FR) were re-fetched to keep complex tables as HTML (FETCH_LOG). FR pages are served as `lang=fr` (no machine-translation marker). |
| 13 | `voiceover-guide/` | Apple iPhone User Guide, VoiceOver chapter | Platform (iOS AT) | EN + FR (`fr-fr`) | 6 EN + 6 FR | Turn on and practice, gestures, operate iPhone, rotor, external keyboard, VoiceOver in apps | **iOS 27** edition. Settings and pointer-device pages skipped (not in scope). |
| 14 | `w3c-wcag22-fr/` | WCAG 2.2, French authorized translation, **2026-09-22** | W3C (translation) | FR | 1 (4 229 lines) | Whole document | Newer than the 2025-03-17 version named in SOURCES.md; that one was checked and not saved. Gives the official French titles (e.g. 2.5.8 "Taille de la cible (minimum)"). |
| 15 | `orange-guidelines/` | Orange Digital Accessibility Guidelines, repo `Orange-OpenSource/a11y-guidelines` @ `053aca9` (2026-12-04) | Practitioner | **EN and FR** (separate trees) | 42 EN + 43 FR | `src/{en,fr}/mobile/` → `orange-guidelines/{en,fr}/`: iOS (design, development, test, audit, checklists, VoiceOver) and Android (design, development, test, audit, checklists, TalkBack) | Supersedes `local/orange_a11y_{ios,android}.txt` (2026-08-07). WWDC notes, images, Flutter and the copy of La Va11ydette JSON were skipped. iOS is one long page per area (`development.md` ≈ 4 700 lines); Android is split by topic. |
| 16 | `observed/` | Device test notes by the project owner | Observed | — | 0 | — | Empty. Until notes are added, every `exampleAnnouncement` / `onStateChange` is `NOT COVERED BY SOURCES`. |
| 17 | `talkback-source/` | Google TalkBack source, repo `google/talkback` @ `229212f` (commit date 2026-03-23, `TfPu_release_16_2`), retrieved 2026-12-10 | Platform (Android AT, source code) | Code + EN / FR / fr-CA strings | 17 | Role.java; compositor role description, node description, hints, content-change rule; gesture mapping; `donottranslate.xml` (defaults); `strings_compositor.xml` (values, values-fr, values-fr-rCA) | Screen reader output only (CLAUDE.md §2 exception). Covers: button (role, disabled, hint words, order), and role words for checkbox, switch, edit box, image, list, tab, progress bar, seek bar. fr and fr-rCA differ (e.g. hint wording, "Sans libellé" vs "Sans étiquette"). May lag behind device TalkBack. |
| 18 | `w3c-understanding-wcag22/` | Understanding WCAG 2.2 (W3C), retrieved 2026-12-13 | W3C | EN | 14 | The Understanding page of each criterion used by `button`: non-text-content, use-of-color, contrast-minimum, resize-text, non-text-contrast, keyboard, focus-order, headings-and-labels, focus-visible, pointer-cancellation, label-in-name, target-size-enhanced, target-size-minimum, name-role-value | Used for the WCAG criterion pages (Intent, Benefits). English only: the French WCAG 2.2 translation links to these pages as “(en anglais)”. Intent and Benefits of all 14 pages were read in full on 2026-12-13. |
| R | `research/` | Research sources — screen reader output (see SOURCES.md table), retrieved 2026-12-10 | Platform (Apple Tech Talk) / Practitioner | EN + FR | 5 | Apple Tech Talk 111433 transcript; Apple Developer Forums 770219 and 736723 (WebFetch extracts); Fabernovel 2017 (FR, native iOS); DISIC screen reader guide (FR, VoiceOver macOS, web) | Covers: button announcements (VoiceOver order, "dimmed" / "estompé"). |

## Local corpus (source 9, `./sources/local/`, kept out of Git)

Copied from `~/Desktop/Source accessibilité`. Dates are the files' modification dates. Not copied: 48 split files
(byte-for-byte duplicates, checked with `cmp`), `apple_developer_accessibility.txt.part1` (misnamed: the first chunk of
the Android design file), and 2 scraper scripts. The empty `wcag2mobile-22.md` was deleted and replaced by source 1.

| File | Real content | Authority | Real language | Date | Status vs online sources |
|---|---|---|---|---|---|
| `Apple_HIG_Complete.md` | All 176 HIG pages | Platform | EN | 2026-08-07 | Superseded by source 4 for its 17 pages; still the only copy of the other HIG pages (all platforms; iOS / iPadOS only are in scope) |
| `apple_developer_accessibility.txt` | Accessibility framework: articles + `AX*` API reference (charts, braille, math…) | Platform | EN | 2026-08-11 | Superseded by source 3 for overlapping pages |
| `android_dev_accessibility_fr.txt` | Android accessibility guide, 243 pages | Platform | **EN** (file name `_fr` is wrong: ~23 000 "the" vs ~1 000 "les") | 2026-08-07 | Superseded by source 10. **Not a French source.** |
| `android_design_ui_mobile_fr.txt` | Android mobile UI design, 831 pages (layout, widgets, patterns…) | Platform | **EN** (file name `_fr` is wrong) | 2026-08-11 | No online equivalent. Little accessibility content. **Not a French source.** |
| `Material_Design_3_Complete.md` | Material 3: overview + specs tabs only, 171 pages | Platform | EN | 2026-08-07 | No accessibility tabs; see MANUAL_TODO |
| `Magenta_A11y_Doc.md` | MagentaA11y site scrape (46 native, 58 web, 11 testing pages) | Practitioner | EN | 2026-08-07 | Superseded by source 5 for native criteria |
| `Atomic_A11y_iOS.md` | Atomic A11y *accessible-ios*: 35 component pages | Practitioner | EN | 2026-08-07 | **Not duplicated** by source 6 (which is *accessible-design*) |
| `atomica11y_accessible_android.md` | Atomic A11y *accessible-android*: 35 component pages | Practitioner | EN | 2026-08-07 | **Not duplicated** by source 6 |
| `orange_a11y_ios.txt`, `orange_a11y_android.txt` | Orange guidelines (EN site scrape) | Practitioner | EN | 2026-08-07 | Superseded by source 15 (2026-12-04, EN + FR) |
| `cvs-health-ios-swiftui-accessibility-techniques-4069efe0….txt` | CVS Health iOS SwiftUI techniques: ~85 technique docs + sample code | Practitioner | EN | 2026-08-11 | No online equivalent |
| `cvs-health-ios-swiftui-accessibility-techniques-68a3c60f….txt` | **Not the techniques repo**: `a11y-check`, a static analyser mapping SwiftUI issues to WCAG 2.2 | Practitioner (tool) | EN | 2026-08-11 | Cite as "a11y-check", for common mistakes only |
| `cvs-health-android-view-accessibility-techniques-baf62c09….txt` | CVS Health Android **Views** techniques: 31 docs | Practitioner | EN | 2026-08-11 | Views only, no Compose |
| `cvs-health-android-view-accessibility-techniques-f53b52ad….txt` | Sample app code for the above (Kotlin / XML) | Practitioner | code | 2026-08-11 | Implementation evidence only |
| `github-annotation-toolkit-8a5edab2….txt` | GitHub Annotation Toolkit: tutorials, checklists (incl. mobile) | Practitioner | EN | 2026-08-11 | Annotation method (CLAUDE.md §5) |
| `google-talkback-d13a87f2….txt` | TalkBack **source code** (462 Java files, no prose) | Platform (code) | Java | 2026-08-11 | Confirmation only, `needsReview`. **Not** a source for spoken output (Observed only). |
| `designsystemproblems_doc.md` | Design System Problems articles, incl. 102 on accessibility compliance | Practitioner | EN | 2026-08-07 | Process / web; low relevance |
| `Design_System_Problems_Clean.txt` | Same site, governance / tokens / versioning only | Practitioner | EN | 2026-08-07 | No accessibility content; overlaps the file above |

## Component coverage

✓ = dedicated page or section. "API" = the source covers the relevant APIs by name, not the component as a whole.
"topic" = covered inside topic pages (forms, headers, navigation…). Online sources first; local only where it adds
something.

| Component | W3C (0, 1, 2, 14) | Apple dev (3) | HIG (4) | VoiceOver guide (13) | Android dev (10) | Material Android (11) | TalkBack help (12) | MagentaA11y (5) | Atomic design (6) | Va11ydette (8) / Orange (15) | Local extras |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `button` | criteria (see note) | ✓ `UIButton`, traits, label/hint API | ✓ buttons | gestures (activate) | API (`Role.Button`, `contentDescription`) | ✓ CommonButton, IconButton, FAB, Extended FAB | gestures | ✓ button | ✓ button | topic | CVS iOS Buttons; Atomic iOS/Android button |
| `text-field` | criteria | ✓ `UITextField`, `UISearchTextField` | ✓ text-fields | typing / keyboard | API (Compose semantics) | TextField (no a11y section) | gestures | ✓ text-input | ✓ input-text | topic (forms) | CVS iOS TextFields, Android InputFieldLabels |
| `toggle` | criteria | ✓ `UISwitch`, `SwiftUI.Toggle`, on/off labels setting | ✓ toggles | — | API (`Role.Switch`, `stateDescription`) | ✓ Switch | — | ✓ toggle-switch | ✓ toggle-switch | topic | CVS iOS Toggles |
| `tab-bar` | criteria | ✓ `UITabBar`, `UITabBarItem` | ✓ tab-bars | — | — | ✓ Tabs, BottomNavigation | — | — | ✓ tabs | topic (navigation) | CVS iOS Tabs; Atomic iOS tab-bar, Android tabs / navigation-bar |
| `modal` | criteria | ✓ `accessibilityViewIsModal`, `UIAlertAction`, `UIActionSheet` | ✓ sheets, alerts, modality | — | API (`paneTitle`) | ✓ Dialog; BottomSheet (no a11y section) | — | ✓ modal, alert-dialog, sheet | ✓ dialog-modal, alert | topic | CVS iOS Sheets, Alerts |
| `list` | criteria | ✓ `UIAccessibilityContainerType.list`, list cells | ✓ lists-and-tables | — | API (merging / traversal) | ✓ List | — | — | — | topic | CVS iOS Lists; CVS Android ListSemantics |
| `image` | criteria | ✓ `UIImageView`, `UIImage`, animated images | ✓ images, image-views | — | API (`contentDescription`) | — | — | ✓ image-decorative, graphics | ✓ image, image-decorative | topic (multimedia) | CVS iOS Images (decorative / informative / functional) |
| `header` | criteria | ✓ `accessibilityHeading`, header trait (via traits page) | typography only | rotor (headings) | API (`heading()`) | — | reading controls | ✓ headings | ✓ heading | ✓ headers theme (Va11ydette) / header pages (Orange) | CVS iOS Headings; CVS Android HeadingSemantics |
| `progress-indicator` | criteria | ✓ `UIProgressView` | ✓ progress-indicators | — | API (`liveRegion`) | ✓ ProgressIndicator, LoadingIndicator | — | ✓ progress-indicator, loading-spinner | — | — | CVS iOS ProgressIndicators |
| `toast` | criteria | ✓ announcement notifications (`UIAccessibility.Notification.announcement`…) | notifications (system notifications, not toasts) | — | API (`liveRegion`) | ✓ Snackbar | — | ✓ snackbar-toast | — | — | CVS Android UXChangeAnnouncements; Atomic Android snackbar |

**WCAG column**: sources 0, 2 and 14 cover every A / AA criterion. Source 1 gives mobile-specific guidance only for the 26
criteria that are not placeholders (see above). That excludes 2.5.8 and 4.1.2, which matter for every component.

## Re-fetched files

8 files were re-fetched to keep complex tables as HTML (their header says `tables: complex tables kept as HTML`):
`talkback-help/6151827.{en,fr}.md`, `talkback-help/6110948.{en,fr}.md`,
`voiceover-guide/use-voiceover-gestures-iph3e2e2281.{en,fr}.md`,
`android-dev/develop_ui_compose_accessibility_scalable-content.{en,fr}.md`. Components that may change: button (TalkBack
and VoiceOver gesture tables, already used), and later every component that cites gestures or text scaling.

## Gaps and risks

1. **No observed announcements yet** (source 16 is empty). Every `exampleAnnouncement` and `onStateChange` will be
   `NOT COVERED BY SOURCES` until you add notes in `observed/`.
2. **WCAG2Mobile is half-written**: 30 of its 56 criteria, including 2.5.8 Target Size and 4.1.2 Name, Role, Value, have
   no mobile guidance yet. For those, use WCAG (0) plus WCAG2ICT (2), cited as such.
3. **French sources**: use only the real French ones, which are 14 (WCAG FR), 8 (Va11ydette FR), 15 (Orange FR), 12
   (TalkBack help FR) and 13 (VoiceOver guide FR). Do **not** use: Android Developers FR (machine translation), or local
   `_fr` files (they are in English).
4. **iOS trait constants**: fetched one level deeper on demand, only for symbols a component uses (6 pages for button,
   see FETCH_LOG). SwiftUI `AccessibilityTraits` is not reachable at that depth.
5. **Material 3 design guidance**: Foundations accessibility pages, plus the text-field and bottom-sheet tabs, still
   need manual export (MANUAL_TODO).
6. **Compose vs Views**: Material Android (11) and CVS Android are Views only. Compose comes only from source 10 and
   from MagentaA11y. Record which one applies for every Android claim.
7. **`toast` on iOS**: no source describes a native iOS toast. The iOS side relies on announcement APIs.
8. **`tab-bar` and `list` on Android**: no MagentaA11y native page, so Practitioner coverage relies on Atomic and CVS.
9. **Version spread**: VoiceOver guide is iOS 27; TalkBack help names 9.1 and 16.x; MagentaA11y and Material Android are
   at their latest commits. Record versions in refs.
