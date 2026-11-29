# Rapid-edit CSS sync verification

Verified locally on 2026-11-29 at `http://localhost:8889/?bricks=run`,
Sample Page, post 2, Hero element `zevhqj`, with Bricks 2.5-beta2.
This fix is included in CSS Studio 1.12.1. The installed local
`assets/js/studio.js` matches the working source.

## Change

Editor changes commit in a microtask before the next native input event.
The native CSS-to-controls flush runs immediately rather than after a second
delay. If Bricks' input-to-CSS direction is still locked, a guarded retry runs
after its 250ms lock. Later CSS edits, native input events, target/settings
replacement and manager destruction invalidate old retries.

## Browser checks

- Native grid columns changed to `repeat(4, 1fr)`, immediately followed by
  pasting CSS with `2fr 1fr` and `gap: 48px`: editor, inputs and canvas agreed.
  Before the patch, the editor/canvas reverted to the older native values while
  the inputs showed the newer CSS values.
- CSS pasted with two columns and a 20px gap, immediately followed by typing
  native columns `repeat(3, 1fr)` and gap `36px`: latest native values appeared
  in CSS without concatenating input text or losing focus.
- The same CSS contained a nested media query with `gap: 12px`. It survived
  native edits; the 502px canvas used 12px while base controls retained 36px.
- Native row gap `17px` and column gap `29px`: both declarations appeared in
  CSS, and computed canvas gap was `17px 29px`.
- After a native columns update appeared in CSS, immediately pasted a new
  stylesheet while the native direction lock was active. Inputs, CSS and canvas
  settled on `3fr 2fr` and `gap: 41px`.
- Reviewed the rendered Builder at its default 1280 by 720 viewport.
- Temporary test tabs were closed without saving. Persisted Hero settings
  remained `{"_cssClasses":"cs-hero"}`.

## Automated checks

- All nine JavaScript regression suites passed, 95 checks total.
- PHP ACSS recipe regression suite passed, 9 checks.
- JavaScript syntax and `git diff --check` passed.
- The new queued-native-write regression fails against the previous source
  with exactly the older CSS overwriting the newer stylesheet.
