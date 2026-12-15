# Glass tab bar and transitions: prototype plan

Scope: the HTML prototype only, per the user's 2026-12-14 request to "add to prototype first for review". The [spec](spec.md) owns the scenarios, the native considerations and the Calendar lag analysis.

1. Add `glass-nav.js`, a presentation controller like `interaction-lab.js`. `renderPhone()` calls `GlassNav.beforeRender()` first, which clones the header, body, actions and bar still on screen. After the render, `GlassNav.afterRender()` places the sliding highlight and, if the page changed, animates the snapshot and the new screen.
2. Decide the transition from page depth (roots 0; Details, Reminders and My Categories 1; Add and Edit 2): deeper is a push, shallower a pop, equal a tab cross-slide. Track the page actually shown, because `navigate()` sets `state.page` before rendering.
3. Use the Web Animations API with transform and opacity only. Cancel running animations and remove the snapshot before starting another transition, and skip all motion under reduced motion.
4. Add `glass-nav.css` with semantic palette tokens: the floating frosted bar, clearance for content, Save and toasts, and the snapshot and dim layers.
5. Gate it to the selected Focus phone outside the interaction lab. Add a **Navigation style** control and a note to `index.html`.
6. Verify with `tests/glass-nav-browser-flows.cjs` (GN01–GN10), registered in `browser-check.cjs` with `--glass-nav`. The runner pins the stored style to today's bar before the older flows.
7. **2026-12-15, in-page switches.** `beforeRender()` also records where each switch's chosen segment sits (`.calendar-view-toggle`, `.preference-segments`). `afterRender()` puts a frosted pill behind each switch's buttons and slides it from the recorded spot only when the same page re-renders. A `ResizeObserver` keeps the pill fitted, and a slide under way is retargeted rather than cut short. Verified by GN11–GN13 in the same flow.
8. Record the proposal in DESIGN's exploration register, the feature catalog, SYSTEM.md and STATUS.

Not in scope: native code, contract changes or the Calendar performance fix. Each needs the user's review and a separate approval.
