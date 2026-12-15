# ADR 015: Glass bar over the page, blur from a recorded page, and page motion through Shell's fragment animations

Status: accepted. Decision date: 2026-12-15. Amends the bottom-bar rendering of [ADR 008](008-focus-design-baseline.md) and DESIGN §9's "native Shell transition; no custom tween".

## Context and provenance

The [glass navigation proposal](../../specs/glass-nav-transitions/spec.md) and the [selected-tab proposal](../../specs/nav-selected-state/spec.md) were HTML-only. On 2026-12-15 the user chose their prototype defaults (GQ1–GQ4, NQ1–NQ4) and approved a plan for native adoption. The plan applied GQ5's default too. The product decisions are the user's. The platform choices below are Claude's: they come from the proposal's native considerations and the plan the user approved, and the user did not review them separately.

Three constraints shaped them:

- Android has no backdrop blur for views. `RenderEffect` (Android 12, API 31) blurs what a view or render node draws, not what lies behind it. The app supports Android 8 (API 26).
- MAUI Shell owns tab and page navigation through fragment transactions in `ShellItemRendererBase`. It animates push and pop with fixed animations and does not animate tab switches.
- Commitments of ADR 008 that stay: the renderer must not take over navigation or Back.

## Decision

1. **Overlay.** The dock with the bar and Add disc moves from below Shell's navigation area into one frame with it, on top. Pages then scroll beneath the card. Root pages read the dock's height from `BottomBarInset` and keep that much clear at their end.
2. **Blur.** The navigation area is wrapped in a `PageFrame` that records its drawing into a `RenderNode`. A card-sized `GlassBackdrop` draws that node, offset to the card, through a blur and saturation `RenderEffect`, and the translucent card draws on top. The backdrop redraws only when the page is dirty. Below Android 12 there is no blur and the card is 92% opaque.
3. **Motion.** A `ShellItemRenderer` subclass overrides MAUI's protected `HandleFragmentUpdate` and `SetupAnimation`. It enables animation for tab switches, chooses the direction from the tab order, and supplies view animations from `Resources/anim` on a path interpolator for the iOS curve. With system animations off it requests none.
4. **Marker.** Filled icons are separate drawables, paired with outline icons in a `StateListDrawable` on each menu item. The bar's tint colours whichever drawable the state selects.

## Rationale

- Recording the page once and drawing the recording twice (normally and blurred) costs a display-list reference, not a second traversal. Blurring only the card-sized node keeps the GPU work to the card's area. This is the approach of the BlurView library's `BlurTarget`; no library was added, consistent with DESIGN §9's "no custom motion library or dependency".
- Invalidating the backdrop on every pre-draw would schedule frames forever, because the backdrop is not part of the page. Checking `IsDirty` on the page ties redraws to real changes.
- Shell's protected hooks keep Shell in charge of the back stack, fragments and Back, as ADR 008 requires. A single host page that swaps content would have replaced Shell navigation. A bitmap snapshot of the old page was the fallback if no hook exposed tab switches; it was not needed.
- View animations in XML are interpolated on the UI thread by the fragment manager. Measured durations stay in one C# source (`MotionRules`), and a test keeps the XML in step.
- Real holes in the filled glyphs are required because the tint recolours every opaque pixel.

## Alternatives considered

- **A blur library** (for example BlurView): adds a dependency for what one small view does.
- **`Window.setBackgroundBlurRadius` / blur-behind:** blurs what is behind the window, not the app's own page.
- **Blur on all versions with RenderScript:** deprecated and slow on older devices; the opaque fallback is simpler.
- **Leave tab switches instant (iOS tab bars do this):** offered as GQ2; the user chose the cross-slide.
- **Keep the lime pill and slide it:** offered as NQ4; the user chose the filled marker without a pill.

## Consequences

- The layout around Shell's bar now depends on MAUI 10's `bottomtablayout` order (navigation area, then bar). If that changes, `Wrap` keeps the old placement, below the page and without blur. A MAUI upgrade needs a phone check of the bar.
- The tab-switch animation relies on MAUI's handling of `animated: true` for `ShellSectionChanged`, which MAUI itself never requests. On 2026-12-15 it was verified only by compiling; the phone check is GN14.
- The blur's cost on the user's phone is unmeasured. If GN21 shows jank, the 92% card can replace the blur on every version without other changes.
- The push dim depends on MAUI painting the navigation area black during an animated change. If it stops doing so, pushes still slide, without the dim.
- System "Remove animations" turns off page, settle and pill motion.

Links: [glass spec GN14–GN21](../../specs/glass-nav-transitions/spec.md#native-adoption-2026-12-15), [marker spec NS09–NS14](../../specs/nav-selected-state/spec.md#native-adoption-2026-12-15), [PRD](../PRD.md#glass-navigation-and-tab-marker-2026-12-15), [SDD](../SDD.md#dashboardcalendar-preview-boundary), [DESIGN](../DESIGN.md#bottom-bar-with-add-action).
