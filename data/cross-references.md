# Cross-references

Questions that a component marks `NOT_APPLICABLE` (owner decision) because another component owns them.
When writing the target component, cover the point there and tick it here.

| From | Field | Target component | What the target must cover | Done |
|---|---|---|---|---|
| button | `navigationFocus.ios.focusOnAppear`, `navigationFocus.android.focusOnAppear` | modal | Where focus goes when a modal appears, including buttons inside it. | ☐ |
| button | `navigationFocus.ios.focusOnAppear`, `navigationFocus.android.focusOnAppear` | toast | Whether focus moves to a toast that contains a button (for example "Undo"). | ☐ |
| button | `navigationFocus.ios.focusOnAppear`, `navigationFocus.android.focusOnAppear` | screen, error state (not in the component list yet) | Focus on a new screen, and on a button that appears with an error state (for example "Retry"). | ☐ |
| button | `navigationFocus.ios.customActions` | list | Custom actions for buttons inside list rows. | ☐ |
