# Gaps

Fields set to `NOT COVERED BY SOURCES`, or covered only partly, per component. Generated from `data/components/*.json`. Fields decided `NOT_APPLICABLE` by the owner are not gaps (see `cross-references.md`).

## button

| Field | Data path | What is missing |
|---|---|---|
| Exact announcement and announcement on state change (VoiceOver and TalkBack) | `screenReader.*.exampleAnnouncement, screenReader.*.onStateChange` | No Observed note in sources/observed/button.md. Exact spoken output comes only from Observed sources (CLAUDE.md, SOURCES.md source 16). |
| iOS API to enlarge a button’s hit region | `responsibility[Touch target size].ios_api, annotatedExample.annotations[2].ios` | No source read for button names an iOS API to enlarge a button’s hit region. |
| Mobile guidance for criteria 1.4.3, 1.4.4, 1.4.11, 2.1.1, 2.4.3, 2.4.6, 2.4.7, 2.5.2, 2.5.8 and 4.1.2 | `wcag[*].mobileApplication (1.4.3, 1.4.4, 1.4.11, 2.1.1, 2.4.3, 2.4.6, 2.4.7, 2.5.2, 2.5.8, 4.1.2)` | WCAG2Mobile has only “Placeholder / Work in Progress” for these criteria; WCAG2ICT is used instead. |
| Mobile guidance for criterion 2.5.5 (Level AAA) | `wcag[2.5.5].mobileApplication` | Level AAA is not covered by WCAG2Mobile or WCAG2ICT. |
| What iOS provides by default for icon-only buttons, touch target size and grouping | `responsibility[Name of an icon-only button, Touch target size, Grouping].system.ios` | No source read for button states an iOS system default for these aspects. |
| Source coverage | `(sources)` | The SwiftUI AccessibilityTraits pages (isButton, isSelected) are not saved: they are more than one level below the crawl. Material 3 accessibility pages are not yet exported (MANUAL_TODO.md). |

## WCAG criterion pages (`data/wcag/`)

| Field | Data path | What is missing |
|---|---|---|
| Mobile guidance for criterion 2.5.5 (Level AAA) | `data/wcag/2.5.5.json mobile` | Level AAA is not covered by WCAG2Mobile or WCAG2ICT. |
| Mobile guidance for criteria 1.4.3, 1.4.4, 1.4.11, 2.1.1, 2.4.3, 2.4.6, 2.4.7, 2.5.2, 2.5.8 and 4.1.2 | `data/wcag/<sc>.json mobile` | WCAG2Mobile has only “Placeholder / Work in Progress”; the “On mobile” text comes from WCAG2ICT (non-web software) and says so. |
| Official French text for Intent, Benefits and On mobile | `data/wcag/*.json intent, benefits, mobile (fr)` | No French translation of Understanding WCAG 2.2, WCAG2Mobile or WCAG2ICT is in the sources. The French text is Claude’s translation, marked `translated: ["fr"]` and shown as “Traduction non officielle”. Titles come from the authorized French translation of WCAG 2.2. |
