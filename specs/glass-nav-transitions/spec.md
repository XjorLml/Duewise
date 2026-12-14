# Glass tab bar and iOS-style transitions (HTML proposal)

Status: **HTML proposal added 2026-12-14 for review; nothing decided.** On 2026-12-14 the user asked: "improve the bottom nav to into a slide over nav. in the release build i experience lag on the rendering specially when navigating to the calendar navigation, add to prototype first for review". After a first prototype replaced the bar with a side drawer, the user clarified: "what i mean for the slide over is the animation like in ios which looks smooth and glass-look when switching navigation not a new type of navigation". The drawer was withdrawn before review. This proposal keeps the Focus navigation and changes only its look and motion. It is a non-normative review artifact in the [design exploration](../../prototypes/design-exploration/index.html#a/dashboard) (`glass-nav.js`, `glass-nav.css`, small hooks in `index.html` and `app.js`). Progress: [tasks](tasks.md); approach: [plan](plan.md).

## What stays and what changes

The destinations, order, centred Add action, pushed pages, Back targets and hidden bar on pushed pages remain those of the [Focus adoption](../focus-adoption/spec.md) and the [PRD Focus exception](../../docs/PRD.md#exclusions-and-deferred-capabilities). No requirement changes. If adopted natively, [DESIGN's bottom bar](../../docs/DESIGN.md#bottom-bar-with-add-action) and motion guidance and the SDD's Shell rendering notes would need review. Navigation behavior would not change.

On the selected Focus phone (`#a/…`, outside the interaction lab), a **Navigation style** control next to the screen selector switches between **Glass & motion** (the default preview) and **Today's bar**. The choice persists under `duewise.glass-nav.v1`.

- **Glass bar.** The same five-slot bar floats 10 px above the bottom with rounded corners and a frosted, translucent surface (backdrop blur 22 px, saturation 180%, a light top highlight). Content scrolls beneath it and shows through the blur. The last row, the Settings Save bar and toasts stay clear of it.
- **Sliding highlight.** The lime active fill is one shape behind the tabs. When you change tabs it slides to the new tab in 520 ms on the iOS curve `cubic-bezier(.32,.72,0,1)`, stretching slightly mid-way. Tabs shrink briefly when pressed.
- **Tab switch.** The old page drifts 24 px away and fades in 220 ms. The new page settles in from the side of the chosen tab in 380 ms.
- **Push (Details, Add, Edit, Reminders).** The new page slides over from the right in 460 ms with an edge shadow. The old page, with its bar, moves 30% left and dims.
- **Pop (Back, Cancel, Save).** The reverse: the page slides away to the right and the page beneath returns from the left.
- **No motion** for in-page updates (choosing a day, filters, search). Rapid taps end the running transition and start the next.
- **Reduced motion** switches pages and the highlight instantly.
- Every animation moves only `transform` or `opacity`. The previous screen is an inert, `aria-hidden` snapshot with its ids removed, discarded when the motion ends.
- The interaction lab and the compare cards keep today's bar.

## Questions for the reviewer

| ID | Question | Prototype default |
|---|---|---|
| GQ1 | Adopt the glass bar, the motion, both, or neither? | Both |
| GQ2 | Tab switch: a cross-slide (shown), a plain cross-fade, or instant as on iOS tab bars? | Cross-slide |
| GQ3 | Should the stretch on the sliding highlight stay, or should it slide without stretching? | Stretch |
| GQ4 | Is the bar's translucency right in light and dark, or should it be more opaque? | 58% light, 52% dark |

## Native considerations (for a later approval)

- **Motion.** MAUI view animations (`TranslateTo`, `FadeTo`) and Android property animators run translation and alpha on the RenderThread. The highlight and push/pop can match the prototype. Tab switches inside Shell need a custom `ShellItemRenderer` or a single host page that swaps content.
- **Glass.** Android has no system backdrop blur behind arbitrary views. Options: `RenderEffect` blur on a captured copy of the content (Android 12+), a maintained blur library, or a translucent tint without blur on older devices. Each option's cost needs measuring on the phone.
- **Smoothness depends on the destination page.** A transition runs smoothly only if the page it reveals is ready. A page that builds hundreds of views during the transition will stutter regardless of the animation. This links the proposal to the Calendar report below.

## Related report: Calendar lag in the release build

The user reports rendering lag in the Release build, especially when opening Calendar. Source inspection on 2026-12-14 (no profiling, no device run) found a likely cause:

- `CalendarPage` rebuilds its month grid from scratch whenever `CalendarViewModel.Days` changes (`RenderMonth`: `MonthGrid.Children.Clear()` and then new views).
- Each day cell is a `Grid` holding a `Border` with a `RoundRectangle`, a `VerticalStackLayout`, two `Label`s and an overlay `Button`, each with app-theme colour setters. A month creates about 30 cells, so roughly 150–200 native views, plus 7 weekday labels.
- `Days` is replaced on every page appearance (`Appearing` → `RefreshAsync` → `LoadAsync` → `RebuildCalendar`), on every date tap and on every month change. Each Calendar tab visit therefore rebuilds the grid on the UI thread, exactly when a transition would run.
- The grid sits inside a `CollectionView.Header`, so every rebuild also re-measures the header.

The proposed native follow-up is separate and **not started**. It needs its own approval and measurements: a Release build, then `adb shell dumpsys gfxinfo` or a Perfetto trace of the Calendar tab switch, before and after.

1. Build 42 cells once and update their text, colours and visibility in place on load, select and month change.
2. Optionally draw the grid in one `GraphicsView` with a single tap handler, keeping per-day accessibility.
3. On appearance, skip `LoadAsync` when nothing changed since the last load. Otherwise update counts without replacing `Days`.
4. If the first-visit cost remains, create the Calendar page eagerly or render the grid after the tab transition.

This fix is worth doing before or together with any native motion work. **Update 2026-12-14:** the user asked to fix the lag first; see [Calendar rendering performance](../calendar-performance/spec.md).

## Acceptance (prototype)

| ID | Scenario | Expected result |
|---|---|---|
| GN01 | Open `#a/dashboard` with no stored style. | Glass & motion is pressed; the bar keeps five slots and the centred Add, floats with a 22 px backdrop blur, and the highlight sits behind Dashboard. |
| GN02 | Tap Calendar. | The highlight slides with an animation; the old page is an inert, `aria-hidden`, id-free tab snapshot; the highlight ends behind Calendar and the page is fully opaque. |
| GN03 | Open a due, then Back. | Push: the snapshot includes the old bar and a dim, and the new page is raised; the bar is hidden on Details. Back pops with a dim beneath; the highlight returns to Dashboard. |
| GN04 | On Dues, tap Add, then Cancel. | Push into the editor, pop back to Dues with the highlight there. |
| GN05 | Tap Settings then Calendar at once. | At most one snapshot; ends on Calendar with the highlight there. |
| GN06 | Choose a day on Calendar; choose a filter on Dues. | No snapshot and no highlight animation. |
| GN07 | Scroll Dues to the end; open Settings. | The last row ends above the bar; Save sits above the bar. |
| GN08 | Choose Today's bar, switch tab, reload, choose Glass & motion. | The original in-flow bar with no highlight element and no transition; persists across reload; the glass returns. |
| GN09 | Interaction lab, compare cards; 320, 390 and 430 px, light and dark, on all four tabs. | Lab and cards keep today's bar and the control is hidden in the lab; no page or phone overflow; the highlight lands on each tab. |
| GN10 | Reduced motion: switch tab, open a due, Back. | No snapshot and no highlight animation. |

The prototype runs in a desktop browser. Its frame rate, blur cost and feel are not evidence for the Android app.
