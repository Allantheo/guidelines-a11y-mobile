/**
 * After a toggle is activated by touch or a pointer (VoiceOver's double-tap included), let go of focus so the
 * focus ring does not stay on it while the user moves on. Keyboard activation (Enter / Space: event.detail === 0)
 * keeps focus on the control, as keyboard users need it.
 */
export function releasePointerFocus(event) {
  if (event.detail > 0) event.currentTarget.blur()
}
