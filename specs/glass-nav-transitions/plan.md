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

Not in scope for the prototype: native code, contract changes or the Calendar performance fix.

## Native approach (2026-12-15)

Decided in the [spec](spec.md#decisions-2026-12-15); scenarios GN14–GN21. Rationale for the platform choices: [ADR 015](../../docs/adr/015-glass-bar-and-page-motion.md).

1. **Rules without MAUI.** [`ViewModels/MotionRules.cs`](../../src/DueDateChecker.App/ViewModels/MotionRules.cs) holds the durations, the iOS curve `cubic-bezier(.32,.72,0,1)`, the tab entry side, and the segmented pill's geometry and stretch. App `MotionRulesTests` check them, and check that the Android animation files use the same durations.
2. **Page motion.** [`DuewiseShellItemRenderer`](../../src/DueDateChecker.App/Platforms/Android/DuewiseShellItemRenderer.cs), returned by `DuewiseShellRenderer.CreateShellItemRenderer`, overrides MAUI's `HandleFragmentUpdate` and `SetupAnimation`. Tab switches are animated (MAUI does not animate them by default) with `duewise_tab_*` animations; push and pop use `duewise_push_*` and `duewise_pop_*`. These are view animations in `Platforms/Android/Resources/anim` with `interpolator/duewise_ios.xml` (and `duewise_ease_out.xml` for the leaving tab). When `ValueAnimator.AreAnimatorsEnabled()` is false, no change is animated.
3. **Glass bar.** `DuewiseShellRenderer.AddDock.Wrap` puts Shell's navigation area (inside a `PageFrame`) and the dock in one `FrameLayout`, the dock raised by Z, so the bar floats over the page. The card is a translucent `GradientDrawable`. On Android 12+ a [`GlassBackdrop`](../../src/DueDateChecker.App/Platforms/Android/GlassBackdrop.cs) behind it draws the page's recorded `RenderNode` through a blur and saturation `RenderEffect`, sized to the card and clipped to its outline. It redraws only when the page is dirty. On Android 8–11 the card is 92% opaque.
4. **Clearance.** The dock reports its height to [`Pages/BottomBarInset`](../../src/DueDateChecker.App/Pages/BottomBarInset.cs). `PageLayout.Connect(underBar: true, listEnd: …)` adds it to the end of Home's content, the Dues and Calendar list footers, and below Settings' Save bar.
5. **In-page switches.** [`SegmentedControl`](../../src/DueDateChecker.App/Pages/SegmentedControl.xaml.cs) draws one `SegmentPill` border behind its buttons and slides it with a MAUI `Animation` (440 ms, iOS curve, stretch). The first placement and width changes snap, and a slide under way is retargeted. Selected buttons became transparent.
6. **Verify.** App tests, Android Debug and Release builds here; then the phone (GN14–GN21) with frame timing, together with calendar-performance CP01.
