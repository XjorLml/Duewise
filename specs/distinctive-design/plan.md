# Distinctive design plan

See the [spec](spec.md) and [tasks](tasks.md).

## Approach

Prototype first, as in earlier rounds. DG1–DG4 are drawn in the HTML decision lab as **round 6**, with today's design next to each option. The user chooses there or in chat. Native work starts only after a choice.

DG5 needs no decision. It is done first, so the lab compares options against a prototype that matches the app.

The other session's open work on the prototype (glass tab bar, selected-tab proposal) is in progress in the same files. Coordinate before editing `index.html`, `app.js` and `styles.css`.

## Ranking

Impact is reach × frequency × severity, each rated 1–3, as in the [round 4 plan](../ux-improvements-4/plan.md). Effort is S, M or L. The scores are the agent's estimates.

| Rank | ID | Reach | Frequency | Severity | Impact | Effort | Why |
|---|---|---|---|---|---|---|---|
| 1 | DG1 | 3 | 3 | 2 | 18 | S | Every root page, every visit. Copy-only in XAML and ViewModels. |
| 2 | DG5 | 2 | 3 | 1 | 6 | S | Removes the mismatch reviewers see first. |
| 3 | DG2 | 1 | 2 | 2 | 4 | S | Reviewers only, but it sets their first impression. |
| 4 | DG3 | 3 | 3 | 1 | 9 | M | Highest lasting distinctiveness. Needs a token check and touches the calendar grid and amount formatting. |
| 5 | DG4 | 3 | 1 | 2 | 6 | M | A brand change. Do it last, so the asset refresh is phone-checked first and concepts are compared against a working baseline. |

DG3 has a higher impact score than DG5 and DG2 but is ordered after them. It needs a decision and a token review, while DG5 and DG2 are prototype-only and small.

## Waves

1. **Wave P1, prototype hygiene (DG5).**
   - Asset-refresh mark in the prototype header.
   - Drawn status marks in rows.
   - Chip wrap at 320–390 px.
   - Update the browser flows that assert the old header or "! Overdue".
2. **Wave P2, decision lab round 6 (DG1–DG4).**
   - DG1: today's titles next to the A and B copy for all five root pages, using the prototype's sample data for the live facts.
   - DG2: a before-and-after mock of the page header and side panels.
   - DG3: the calendar with the due-date dot, and amounts with smaller centavos.
   - DG4: three logo concepts in a size strip.
   - Export, shared IDs and tests as in rounds 4–5.
3. **Wave N1, native copy (DG1, after a choice).**
   - Five headings and their subtitles; ViewModel properties for the live-fact subtitles.
   - Empty-state labels.
   - Update the prototype's `app.js` and `decision-lab.js` strings that copy the native text.
   - Update the DESIGN voice table and §8.
4. **Wave N2, signature (DG3, after a choice).**
   - Tokens; the calendar due-date dot; an amount style with smaller centavos (formatting helper plus tests).
   - Update the DESIGN §3 and §4 contrast and type tables.
5. **Wave N3, brand (DG4, after a choice and after the asset-refresh phone checks).**
   - Redraw from the chosen concept with the asset-refresh geometry pipeline.
   - Update DESIGN §2.

## Affected files (by wave)

| Wave | Files |
|---|---|
| P1 | `prototypes/design-exploration/index.html`, `app.js`, `styles.css`, `tests/*-flows.cjs` |
| P2 | `decision-lab.js`, `decision-lab.css`, `tests/decision-lab.test.cjs`, a new `tests/decision-round6-flows.cjs` |
| N1 | `Pages/DashboardPage.xaml`, `DuesListPage.xaml`, `CalendarPage.xaml`, `SettingsPage.xaml`, `ReminderSettingsPage.xaml`; the ViewModels behind any live-fact subtitle; empty-state labels; tests that pin copy; DESIGN |
| N2 | `Resources/Styles/Colors.xaml`, `Styles.xaml`, `Pages/CalendarPage.xaml`, the amount formatting in Core or ViewModels, tests; DESIGN §3, §4 and §7 |
| N3 | `Resources/Images/brand_mark*.svg`, `Resources/AppIcon/appiconfg.svg`, `Resources/Splash/splash.svg`, `drawable/splash_night.xml`; DESIGN §2 |

## Verification

| Level | What |
|---|---|
| Prototype | Node unit tests and browser flows for round 6 (DG01), and P1 (DG06), at 320 and 390 px, in light and dark, under reduced motion. Review the screenshots. |
| App, automated | Tests for any ViewModel subtitle text (DG02) and the amount formatting (DG04). Run the app tests on their own, not beside other builds. |
| Build | Android Release build after N1–N3 (CI, or a machine with `maui-android`) |
| Phone | Titles and subtitles at 100% and 200% text and with TalkBack (DG02); the calendar dot and amounts in both themes (DG04); the logo after N3 |
| User | Choices in the lab, and acceptance of each wave |

## Risks

- **DG1 removes personality as well as slop.** The open question on warmth keeps one deliberate place for it.
- **Live-fact subtitles must use the page's real data** (Asia/Manila date, centavo amounts), never sample text in the app, and must read well when there are no dues.
- **DG3's dot could be mistaken for a status.** It must stay paired with words and pass 3:1 on both surfaces.
- **Concurrent prototype edits:** coordinate with the session that owns the glass-nav and selected-tab work.
