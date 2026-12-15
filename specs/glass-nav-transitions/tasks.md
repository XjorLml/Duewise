# Glass tab bar and transitions tasks

See the [spec](spec.md) and [plan](plan.md).

## HTML proposal — 2026-12-14

- [x] Withdrew the first interpretation (a side drawer replacing the bar) after the user's clarification; its files were removed before review and no records were kept.
- [x] Glass bar, sliding highlight, tab cross-slide and push/pop transitions on the selected Focus phone, with a Navigation style control that restores today's bar.
- [x] Browser flow `node tests/browser-check.cjs --glass-nav` passed GN01–GN10. Agent-observed 2026-12-14 in Playwright's `chrome-headless-shell` (build 1255, via `EDGE_PATH`), Linux/WSL2, Node 24.16.0.
- [x] Full browser suite: all six flow groups printed PASS (catalog, interaction lab, essential editor, decision lab, notification lab, glass). The run then ended on one runtime error, `TypeError: Cannot read properties of null (reading 'amount')` in `validate()` via the `focusout` handler after an editor closed. The same error appeared in the baseline run before this work. It is pre-existing and not fixed here. Agent-observed, same environment.
- [x] Node unit tests unchanged and passing: model 8, essential model 3, catalog 6, decision lab 7, notification lab 4.
- [x] Visual review of generated screenshots (ignored `.qa/glass-nav-*.png`): the dashboard, mid-way frames of a tab switch, a push and a pop, and Dues at 390 px in light and dark. Fixed during review: the extra control made the toolbar overflow at 390 px; the row now wraps.
- [x] User review of the prototype and answers to GQ1–GQ4: prototype defaults, 2026-12-15 ([decisions](spec.md#decisions-2026-12-15)).

Limits: a desktop browser's frame rate and blur cost say nothing about the Android app.

## In-page switches: 2026-12-15

- [x] The frosted pill slides inside Calendar Month/Week and Settings Appearance and Start of week, in the glass style only (`glass-nav.js`, `glass-nav.css`). Day cells, Dues filter chips and the concept switcher are left out; the [spec](spec.md#in-page-switches) explains why.
- [x] Found during verification: the Settings track changed width after the pill was placed, leaving it 4.5 px off. The pill now follows its track with a `ResizeObserver`, and a running slide is retargeted rather than finished early.
- [x] `node tests/browser-check.cjs --glass-nav` passed GN01–GN13. Agent-observed 2026-12-15 in Playwright's `chrome-headless-shell` (build 1255, via `EDGE_PATH`), Linux/WSL2, Node 24.16.0.
- [x] Full browser suite: all seven flow groups printed PASS, exit 0, on the second run. The first run stopped early on the intermittent CDP error `Inspected target navigated or closed`, which was also seen once before this work. Node unit tests: 34/34. Agent-observed, same environment.
- [x] Visual review of the ignored `.qa/glass-seg-calendar-midway.png` and `.qa/glass-seg-settings-midway.png`, frozen 180 ms into a slide.
- [x] GQ5: prototype default (sliding pill) applied in the plan the user approved on 2026-12-15; not answered separately.

## Native follow-ups

- [x] Calendar lag: reuse the month cells instead of rebuilding them; see [calendar-performance](../calendar-performance/tasks.md), whose phone measurement (CP01) is still open.
- [x] DESIGN 2.7.0 motion, bar and segmented control; SDD Shell rendering; PRD section; [ADR 015](../../docs/adr/015-glass-bar-and-page-motion.md).
- [x] Native implementation ([plan](plan.md#native-approach-2026-12-15)): `MotionRules`, `DuewiseShellItemRenderer` with view animations, glass dock with `GlassBackdrop`, `BottomBarInset` clearance, `SegmentedControl` pill.
- [x] Automated evidence, agent-observed 2026-12-15 on Linux/WSL2: `MotionRulesTests` 22/22; full App suite 426/426 (.NET SDK 11.0.100); Android Debug build with .NET SDK 10.0.404 (android 36.1.135, maui-android 10.0.110 workloads), 0 warnings and 0 errors. Release build: see [STATUS](../../docs/delivery/STATUS.md#current-focus).
- [x] Defect found on the phone and fixed in source (2026-12-15). After installing 1.0.4, the user's M2101K6G (Android 13) showed an empty Dues page with a squeezed header under the Add disc. Over wireless adb (agent-observed: screenshot and `dumpsys activity top`), the page fragment's container was the bar's Add slot (`BottomNavigationItemView`, view ID 2), not Shell's navigation area (also ID 2). The glass frame had put the dock before the page, so Shell's search by ID found the slot first. `DuewiseShellRenderer` now adds the page first and hands window insets to both children itself. A new APK has not yet been installed or checked on the phone.
- [ ] Phone: GN14–GN21 in light and dark, on the user's phone in a Release build, including frame timing (GN21) and, if one is available, an Android 8–11 device or emulator for the card without blur. No device or emulator was attached here.
