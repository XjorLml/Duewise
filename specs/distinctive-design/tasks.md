# Distinctive design task tracking

See the [spec](spec.md) and [plan](plan.md).

## Planning — 2026-12-15

- [x] Review and ratings in chat, from agent-observed screenshots of the prototype's Dashboard and Dues phone screens (Playwright `chrome-headless-shell` build 1255, Linux/WSL2, 2026-12-15). Agent judgement; not measured.
- [x] Spec with findings DG1–DG5, options, acceptance scenarios DG01–DG06 and open questions; plan with ranking and waves.
- [x] User choices: "go with the recommended options" (2026-12-15). Open questions 1 (Filipino or Taglish copy) and 2 (how much warmth) are still unanswered; question 3 was answered by the choice of DG3 A.

## Wave P1 — prototype hygiene (DG5)

- [x] Asset-refresh mark in the prototype header: studio header and phone header (`BRAND_MARK` in `app.js`); the tile is hidden in dark mode, as DESIGN §2 does in the app.
- [x] Drawn status marks in prototype rows: check, alert, filled dot and ring, as `Pages/Glyph.cs` draws them. Before, rows typed ✓, ! and ○, so Due today showed a ring.
- [x] Dues filter chips without a lone wrapped chip at 320–390 px: one row that scrolls sideways, chip padding 9 px. Chip height and tap area unchanged, so no DESIGN §7 anatomy change.
- [x] Browser flows updated and passing; screenshots reviewed (DG06). New `tests/brand-marks-browser-flows.cjs` (`--brand`) checks the marks, each status's drawn kind, one chip row and no overflow on Dues and Dashboard at 390 and 320 px in light and dark.
- [x] Also fixed a runtime error that predates these changes: an editor field's focusout after `navigate()` had closed the form called `validate()` on a null form. It reproduced on a clean HEAD (c61d107, b78b572 before the commit messages were reworded) worktree, so it is not caused by DG5. `validate()` now returns early when no form is open.

Evidence, 2026-12-15, agent-observed (Playwright `chrome-headless-shell` build 1255 via `EDGE_PATH`, Linux/WSL2, branch `calendar-perf-glass-nav`, uncommitted working tree): `node --test tests/*.test.cjs` 37/37 pass; `node tests/browser-check.cjs` all eight flows PASS with no browser runtime errors (exit 0). Screenshots `.qa/dg5-{dues,dashboard}-{light,dark}-{390,320}.png` reviewed by the agent.

## Wave P2 — decision lab round 6 (DG1–DG4)

- [x] DG1 copy options for the five root pages and the Calendar empty state, next to today's titles, in light and dark.
- [x] DG2 page-header and side-panel before and after (scaled; the review page has no dark theme).
- [x] DG3 calendar due-date dot and smaller-centavo amounts, in light and dark, with the measured coral contrast in the drawing. Option B is drawn in a stand-in system serif because no family is chosen.
- [x] DG4 three logo concepts in a 16, 24, 32, 48 and 192 px strip, ink tile in light and glyph only in dark, next to today's mark (DG05).
- [x] Node tests and round 6 browser flows passing; screenshots reviewed (DG01).

Round 6 is the lab's default round (`#ux-decisions`, key `duewise.ux-decisions.r6.v1`). It lists the decisions by impact (DG1 18, DG3 9, DG4 6, DG2 4), the lab's rule for every round. The plan's rank order also weighs effort. DG4's options are A1–A3 (the three concepts) and B (keep). Recommending concept 1 is the agent's judgement: it reuses DG3 A's dot. Evidence, 2026-12-15, agent-observed (same environment): unit tests in `tests/decision-lab.test.cjs` for the round 6 ranking, recommendations first, copy, theme close-ups, dot, centavos, mark sizes and export; `tests/decision-round6-flows.cjs` in the full browser run above, at 1440, 390 and 320 px. Screenshots `.qa/decision-r6-DG{1,2,3,4}.png` and `.qa/decision-mobile-{390,320}-r6-DG3.png` reviewed by the agent.
- [x] User choices recorded in the [spec](spec.md#decision-log) decision log, and round 6 marked decided in the lab (DG1 A, DG3 A, DG4 A1, DG2 A).

## Native waves (after choices)

- [x] N1: DG1 copy. The five root titles and the empty Calendar day changed in XAML. Live captions come from `HeadingFactText` on the Dashboard, Dues, Calendar and Reminders ViewModels, plus `DayEmptyText`. Tests: `DistinctiveDesignTests` and a `ReminderTests` addition. DESIGN voice table and the §8 note updated, and the prototype's Focus pages mirror the copy.
- [x] N2: DG3. `DueMarker` token; the calendar day dot with a ring when selected; the Dashboard next-due dot; `Pages/AmountLabel.cs` (62 % centavos in JakartaMedium and `textSecondary`) on the Dashboard and Details heroes and on row amounts; the Android `tnum` mapping in `MauiProgram`. The implicit Label style now applies to derived types. DESIGN §3, §4 and the calendar grid updated; the prototype mirrors the dot and centavos.
- [x] N3: DG4 A1 mark redraw in `brand_mark.svg`, `brand_mark_dark.svg`, `appiconfg.svg`, `splash.svg` and `drawable/splash_night.xml`, plus the prototype's studio and phone marks. Rendered at 16–192 px and inside the splash crop circle (agent-observed). DESIGN §2 updated.
- [x] DG2 A in the prototype page: functional title, sentence-case section labels, no eyebrows, serif accent, giant letter, brand comparison or footer taglines. Exception: the "Selected tab · proposal" heading belongs to the nav-tabs proposal and was left alone.
Evidence, 2026-12-15, agent-observed (Linux/WSL2, SDK 11.0.100, uncommitted working tree on c61d107):

- App tests: 369/370 in the full run. The one failure was `CreateAndListTests.Repeated_save_during_pending_write_does_not_insert_twice`, the known 10-second `WaitAsync` timeout under load; it passed alone. The four new `DistinctiveDesignTests` and the Reminders On/Off assertions passed.
- Scratch compile: `AmountLabel.cs` compiled with Glyph, GlyphButton and StatusLine against Microsoft.Maui.Controls 10.0.110 (no XAML, no Android). 24/24 behaviour checks passed, including the centavo split, 62 % size, a later font size, "No amount" unchanged and only two-digit centavos split.
- Prototype: Node tests 37/37; all eight browser flows PASS with no runtime errors.
- Marks rendered by the agent at 16, 24, 32, 48 and 192 px, and inside the 2/3 splash crop circle.
- Not compiled: the XAML (`DashboardPage`, `DuesListPage`, `CalendarPage`, `SettingsPage`, `ReminderSettingsPage`, `DueRow`, `DueDetailPage`) and `CalendarPage.xaml.cs`, because the machine has no MAUI workload.

- [ ] Android Release build; phone checks DG02 and DG04, the AmountLabel (`FormattedText` plus `tnum`) and the calendar dot position at 100 % and 200 % text; the asset-refresh phone checks AR01–AR13 now apply to the redrawn mark.
