# Manual export to-do

Pages that could not be fetched automatically. Save each one from a browser into `./sources/<source-id>/`, as
SOURCES.md describes ("Manual export"):
- **Print > Save as PDF**, or copy the page text into a `.md` file;
- name the file after the page (e.g. `text-fields-accessibility.md`);
- put the page URL on the first line, or in the file name.

Tick each box when the file is in place. URLs marked *(verify)* follow Material 3's usual URL pattern, but they are not
confirmed by any saved source. If one does not exist, note it here instead of exporting.

Updated 2026-12-09, after sources 0–15 were acquired.

## Source 7: Material Design 3 (`./sources/material3/`)

m3.material.io cannot be fetched (SOURCES.md §7). **Source 11 (`material-android/`) now covers most component
accessibility.** Each of these docs has its own "Making … accessible" section: CommonButton, IconButton,
FloatingActionButton, ExtendedFloatingActionButton, Switch, Tabs, BottomNavigation, Dialog, List, ProgressIndicator,
LoadingIndicator, Snackbar. Those Material 3 component tabs are no longer needed.

What is still needed:

### 1. Foundations > Accessibility (design guidance; not covered by source 11)

- [ ] https://m3.material.io/foundations/overview (hub: export the accessibility pages it links to)
- [ ] https://m3.material.io/foundations/overview/assistive-technology *(verify)*
- [ ] https://m3.material.io/foundations/designing/structure *(verify)*
- [ ] https://m3.material.io/foundations/designing/flow *(verify)*
- [ ] https://m3.material.io/foundations/designing/elements *(verify)*
- [ ] https://m3.material.io/foundations/designing/color-contrast *(verify)*
- [ ] https://m3.material.io/foundations/content-design/alt-text (images: the only Material source for `image`)

### 2. Component tabs where source 11 is thin

| Project component | Why | Page to export |
|---|---|---|
| `text-field` | `material-android/TextField.md` has no accessibility section, only 9 scattered mentions | - [ ] https://m3.material.io/components/text-fields/accessibility *(verify)* |
| `modal` (bottom sheet) | `material-android/BottomSheet.md` has no accessibility section | - [ ] https://m3.material.io/components/bottom-sheets/accessibility *(verify)* |

### 3. Optional (only if you want Material 3 design-level wording in addition to source 11)

Component accessibility tabs for buttons, icon-buttons, floating-action-button, switch, tabs, navigation-bar, dialogs,
lists, progress-indicators, loading-indicator, snackbar: `https://m3.material.io/components/<name>/accessibility`
*(verify)*.

## Source 3: Apple Developer, Accessibility (`./sources/apple-accessibility/`)

- [ ] https://developer.apple.com/documentation/accessibility/integrating-accessibility-into-your-app
  Listed in SOURCES.md, but the `.md` version returns **404** (all case and underscore variants were tried). The current
  Accessibility hub no longer links to it, so the page was probably removed or renamed. Check in a browser. If it still
  exists, export it. If not, remove it from SOURCES.md.

## Nothing to export

- Source 4 (Apple HIG): all 17 in-scope pages fetched as `.md`.
- Sources 10, 12, 13 (Android Developers, TalkBack Help, VoiceOver guide): all in-scope pages fetched in English and French.
