# Glass tab bar and iOS-style transitions (HTML proposal)

Status: **Decided 2026-12-15 and implemented natively; phone checks pending.** The user answered GQ1–GQ4 with the prototype defaults; GQ5 was not put to the user and takes its prototype default ([decisions](#decisions-2026-12-15)). The [native adoption](#native-adoption-2026-12-15) section owns the app scenarios GN14–GN21. History: the HTML proposal was added 2026-12-14 for review. On 2026-12-14 the user asked: "improve the bottom nav to into a slide over nav. in the release build i experience lag on the rendering specially when navigating to the calendar navigation, add to prototype first for review". After a first prototype replaced the bar with a side drawer, the user clarified: "what i mean for the slide over is the animation like in ios which looks smooth and glass-look when switching navigation not a new type of navigation". The drawer was withdrawn before review. This proposal keeps the Focus navigation and changes only its look and motion. It is a non-normative review artifact in the [design exploration](../../prototypes/design-exploration/index.html#a/dashboard) (`glass-nav.js`, `glass-nav.css`, small hooks in `index.html` and `app.js`). Progress: [tasks](tasks.md); approach: [plan](plan.md).

**Update 2026-12-15:** the user asked to "add glass motion when switching in pages such as calendar > month/week, Settings > Monday/Sunday. And other where it applies". The glass style now also slides a frosted pill inside the phone's segmented switches ([in-page switches](#in-page-switches), GN11–GN13). Still a proposal; nothing decided.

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

### In-page switches

With Glass & motion, the three segmented switches on the phone use the same motion as the bar: Calendar's **Month / Week**, and Settings' **Appearance** (System / Light / Dark) and **Start of week** (Monday / Sunday).

- The chosen segment's fill becomes one frosted pill behind the buttons. It uses the bar's surface mix and a light top highlight, with a darker variant in dark mode.
- Choosing another segment slides the pill there in 440 ms on the same iOS curve, with a smaller stretch than the bar. The chosen label fades in, and segments shrink briefly when pressed. The screen itself does not move. This is still an in-page update.
- Only the switch you touch moves. Arriving on Calendar or Settings places the pill without motion.
- The pill follows its switch if the track changes width, for example when a scrollbar settles or the phone width changes. A slide under way keeps going towards the new spot.
- The pill is decorative (`aria-hidden`). The buttons keep `aria-pressed` and their order.
- Reduced motion moves the pill at once. Today's bar keeps each switch's original fill, with no pill.

These do not get the pill:

- **Day cells in the calendar** are a grid of dates, not a switch, and choosing a day stays motionless (GN06).
- **Dues status filters** are chips that wrap across rows, so a single sliding pill does not fit them. Another review session is currently changing their wrapping. A follow-up could add a chip-press effect instead.
- **The concept switcher** sits outside the phone. It is page chrome, not app UI.

## Questions for the reviewer

| ID | Question | Prototype default |
|---|---|---|
| GQ1 | Adopt the glass bar, the motion, both, or neither? | Both |
| GQ2 | Tab switch: a cross-slide (shown), a plain cross-fade, or instant as on iOS tab bars? | Cross-slide |
| GQ3 | Should the stretch on the sliding highlight stay, or should it slide without stretching? | Stretch |
| GQ4 | Is the bar's translucency right in light and dark, or should it be more opaque? | 58% light, 52% dark |
| GQ5 | Should the in-page switches use the sliding glass pill too, or keep today's fill? | Sliding pill |

## Decisions (2026-12-15)

The user was shown GQ1–GQ4 again on 2026-12-15 and chose the prototype default each time. GQ5 was missed when the questions were listed. The plan applied its default because the user had picked every other default, and the user approved that plan. It can be reversed alone: the segmented control would return to a per-button fill.

| ID | Decision | Source |
|---|---|---|
| GQ1 | Both: the glass bar and the motion | User, 2026-12-15 |
| GQ2 | Cross-slide on tab switches | User, 2026-12-15 |
| GQ3 | Keep the stretch. The filled tab marker (NQ4) hides the bar's sliding pill, so natively only the segmented pill stretches | User, 2026-12-15 |
| GQ4 | Surface 58% opaque in light, 52% in dark | User, 2026-12-15 |
| GQ5 | Sliding pill in the in-page switches (prototype default) | Default applied in the approved plan; not answered separately |

## Native adoption (2026-12-15)

Scope: look and motion only; destinations, order, Add, Back targets and the hidden bar on pushed pages are unchanged. Approach: [plan](plan.md#native-approach-2026-12-15). Contracts: [DESIGN bottom bar](../../docs/DESIGN.md#bottom-bar-with-add-action), [segmented control](../../docs/DESIGN.md#segmented-control-as-built-2026-11-05), [motion](../../docs/DESIGN.md#9-interaction-and-motion), [SDD Shell rendering](../../docs/SDD.md#dashboardcalendar-preview-boundary), [ADR 015](../../docs/adr/015-glass-bar-and-page-motion.md).

What differs from the prototype, and why:

- **Blur needs Android 12.** On Android 8–11 the card is 92% opaque with no blur, so text beneath never competes with the captions.
- **No sliding pill on the bar.** NQ4 chose the filled marker; the chosen icon settles instead ([NS12](../nav-selected-state/spec.md#native-adoption-2026-12-15)).
- **Push dim and edge shadow.** The old page dims by fading to 86% over the black that MAUI paints behind an animated change. No edge shadow is drawn on the incoming page.
- **Rapid taps.** Android's fragment manager orders the transactions; the running animation is not cut short as in the prototype. Check it on the phone.
- **Calendar has no Month/Week switch natively**, so the in-page pill applies to Settings' Appearance and Start of week only.
- The segmented pill is the opaque surface with a light edge; there is no blur inside a switch, as in the prototype.

| ID | Scenario | Expected result |
|---|---|---|
| GN14 | Switch from Home to Calendar, then from Dues to Home. | The old page drifts about 24 dp away and fades in 220 ms; the new page settles in from the chosen tab's side (right, then left) in 380 ms on the iOS curve. No black flash between pages. |
| GN15 | Open a due, then Back; tap Add, then Cancel; open Reminders from Settings, then Back. | Push: the new page slides over from the right in 460 ms and the old page moves 30% left and dims. Pop: the reverse. The bar stays hidden on the pushed pages. |
| GN16 | Choose a day on Calendar, a filter on Dues, and type in Dues search. | No page motion. |
| GN17 | Turn on Android's "Remove animations", then repeat GN14, GN15, GN20 and a tab change. | Pages, the settling icon and the switch pill change at once. |
| GN18 | On Android 12+, scroll Dues so rows pass under the bar, in light and dark. | The rows show blurred through a card that is 58% (light) or 52% (dark) surface with a 1 dp light edge, floating 10 dp above the navigation inset. On Android 8–11, the card is 92% opaque with no blur. |
| GN19 | Scroll to the end of Dues, Calendar and Home; open Settings; show a message with Undo. | The last row, the Calendar footer note and Settings' Save bar end above the bar; the message sits above the dock. |
| GN20 | In Settings, change Appearance, then Start of week, then leave and return. | Only the touched switch's pill slides, 440 ms with a slight stretch, and ends behind the chosen segment. Arriving on Settings places it without motion. TalkBack reads "Light, selected" and never focuses the pill. |
| GN21 | Release build: switch to Calendar and back ten times with `adb shell dumpsys gfxinfo <package> reset` before and a dump after. | Janky frames are recorded next to the [calendar-performance](../calendar-performance/spec.md) CP01 numbers. Blur cost is judged from the same run; if it janks, the 92% card replaces blur on every version. |

GN14, GN15 and GN20 have automated checks for their rules (entry side, durations and pill geometry in `MotionRulesTests`); their look and feel need the phone.

## Native considerations (from the proposal, 2026-12-14)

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
| GN11 | On Calendar, choose Week, then Month. | One `aria-hidden` frosted pill in the switch slides with an animation. There is no page snapshot and no bar highlight animation. The pill ends exactly behind the pressed segment, whose own fill is transparent. |
| GN12 | On Settings, change Start of week, then change it back. | Only the Start of week pill slides (Appearance stays still), and the slide is still running 200 ms in. It ends behind the pressed day. At 320, 390 and 430 px, in light and dark, every switch's pill sits behind its pressed segment. |
| GN13 | Today's bar; then reduced motion on Calendar. | Today's bar shows no pill and keeps the pressed segment's own fill. Under reduced motion the pill moves to Week with no animation. |

The prototype runs in a desktop browser. Its frame rate, blur cost and feel are not evidence for the Android app.
