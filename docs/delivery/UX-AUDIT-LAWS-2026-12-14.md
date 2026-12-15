# UI/UX audit against the Laws of UX — 2026-12-14 (fifth audit)

The user supplied a structured audit brief on 2026-12-14 (Laws of UX, visual foundations, components and behaviour, a fixed output format). This report follows that brief. It builds on the [same-day craft review](UX-REVIEW-2026-12-14.md) (UX36–UX54): those findings are re-rated here on the brief's severity scale and are not re-argued, and new findings continue at UX55. It records findings only. [PRD](../PRD.md) owns behaviour and [DESIGN](../DESIGN.md) the UI system; nothing here is decided.

## 0. Brief, filled in

| Item | Value (source) |
|---|---|
| Product | Duewise: tracks what students and employees in the Philippines owe and when, offline ([PRD](../PRD.md)) |
| Platform and stack | Android, .NET MAUI (Shell with a custom `DuewiseShellRenderer`), SQLite |
| Primary tasks | "add a due", "mark it paid", "see what is overdue or due today", "check the month", "get reminded" (PRD R01–R08, F02–F05) |
| Accent and its job | Lime #D9F27E, reserved for the Add disc (the primary action). It also marks the selected tab today, and in dark mode it is Primary too (UX50) |
| Locale | ₱ with two decimals (`₱N2`), `dd MMM yyyy`, Asia/Manila, English |
| Reference device and build | **None available in this session**: no phone attached (`adb devices` empty) and no emulator image installed |
| Token source | `Resources/Styles/Colors.xaml`, `Styles.xaml`; rules in DESIGN §3–§9 |
| Comparable apps | Inferred, not given by the user: Google Tasks and Google Calendar (completing and dating items); bank and e-wallet bill reminders (amount formats) |
| Scope | All native screens: Dashboard, Calendar, Dues, Details, Add/Edit, Settings, Reminders, category picker, bottom bar |

## Method and limits

- **The brief's first rule could not be met.** The primary tasks were not performed on a Release build, and no screenshots of the native app were taken in either mode, at either size or at the largest font. Every number below is therefore **computed from code or tokens** (with `file:line`) or **inferred**; nothing is **measured** on a device. Timings (Doherty) are all "not measured".
- Contrast and colour-vision values are computed from the token hex values (WCAG 2.x luminance; Machado 2009 matrices at full severity for deuteranopia and protanopia).
- Observer: agent, 2026-12-14, source at branch `calendar-perf-glass-nav` (`3e30f1b` plus uncommitted prototype work, which does not touch the app).

## 1. Summary

1. Tested: the native app's source, tokens and Android resources for all screens in scope, against Material 3, WCAG 2.2 AA and DESIGN's own rules; no device run.
2. Device and build: none. Every value is computed from code or inferred, and every timing is unmeasured.
3. Modes: light and dark, from both token sets. Large font is taken from the earlier browser measurements in the app font (UX48).
4. Verdict: the structure is sound. The tasks are short, inputs are forgiving in most places, and errors explain how to fix them. The weak layer is feedback: loading, pressing, focus and edges. It is fixable with small, local changes. No Blocker was found.
5. Biggest problem: tapping around the app does not feel responsive. A loading row flashes on every return to Dashboard and Dues (UX36), and the rows give no press feedback or button role (UX37).

## 2. Findings

Severity follows the brief: Blocker (task fails or data lost), Major (task slowed or error likely), Minor (noticeable friction), Polish (inconsistency). Evidence: **C** = computed from code or tokens, **I** = inferred. Effort: S (one style, file or token), M (several files or a DESIGN/PRD review), L (new behaviour).

| # | Severity | Principle (section) | Screen and element | Evidence | Smallest fix | Effort |
|---|---|---|---|---|---|---|
| UX36 | Major | Doherty (§2), loading (4.1) | Dashboard, Dues: loading row | C: reload on every `Appearing` shows "Loading your dashboard…" with no delay and no skeleton, then removes it, so content jumps ([details](UX-REVIEW-2026-12-14.md#findings)) | `ShowLoading => IsBusy && !HasLoaded`, as Calendar already does | S |
| UX37 | Major | Affordance (3.1), feedback (4.1) | Dashboard rows, Settings → Reminders, Dues selection | C: `TapGestureRecognizer` on Grid/Border; no pressed state, no button role for TalkBack | Transparent `OverlayButton` over each row (the UX10 pattern) | S |
| UX38 | Major | Colour contrast (3.5) | Light mode: counters, Settings rows, category rows | C: edge #C9D0CC is 1.57:1 on white and 1.48:1 on the page (WCAG 1.4.11 needs 3:1); dark passes at 3.10:1 | `borderStrong` ≈ #848E88 (3.38:1) on tappable cards | S |
| UX40 | Major | Focus state (4.1) | Every filled button, selected chips | C: `Focus` = `Primary`, so the 3 dp focus border matches the fill (WCAG 2.4.7) | Outer ring with a 2 dp gap, or a distinct `focus` token | M |
| UX55 | Minor | Von Restorff (§2), accent (3.5) | Bottom bar on every root screen | C: two lime highlights compete, the 36×32 selected-tab pill and the 56 dp Add disc (`DuewiseShellRenderer.cs:86,117`). In dark mode, lime also marks the selected chip, links and every type icon (UX50), so Dues with 7 sample rows shows about 10 lime elements | Mark the current tab with a filled icon and a bold caption, and keep lime for Add only. Previewed in [nav-selected-state](../../specs/nav-selected-state/spec.md) (NQ1) | M |
| UX56 | Minor | Fitts (§2) | Filter chips, link buttons, counters, overlay icon buttons, Calendar month arrows | C: `MinimumHeightRequest` 44 in `FilterChip`, `LinkButton`, `CounterButton` and `OverlayButton` (`Styles.xaml:332,343,352,380`), against DESIGN's own "48 dp minimum for buttons, fields and calendar dates" ([DESIGN](../DESIGN.md) touch targets). The month arrows are 44×44 dp with a 4 dp gap (`CalendarPage.xaml:31–39`), below the brief's 8 dp. The ~40–44 dp day cells are the approved UX15 exception | Raise those four styles to 48 and the arrow gap to 8 | S |
| UX57 | Minor | Postel (§2) | Add/Edit: Amount | C: `\A[0-9]+(?:\.[0-9]+)?\z` (`DueEditViewModel.cs:553`) rejects "₱1,250.00", "1,250", "1 250", "PHP 1250", ".50" and "1250.". A value pasted from a bank or e-wallet message fails, although the error does show an example | Remove a leading ₱ or PHP and thousands commas before validating, and show the value back as `1250.00`. The HTML prototype's reviewed rule does this (DESIGN register, "PHP paste normalization"); "1 250" stays refused (narrowed from "spaces" when the fix was drawn, see [round 5](../../specs/ux-improvements-5/spec.md#ux57--amounts-pasted-as-they-are-written)) | S |
| UX39 | Minor | Miller (§2), type (3.4) | Hero, row amounts, counters, calendar numbers | C: proportional digits ("1" 392 vs "0" 716 units); `tnum` exists in all four weights | `FontFeatureSettings = "tnum"` via one handler mapping | S |
| UX41 | Minor | Hierarchy (3.2), serial position (§2) | Dashboard top half | C: the order is tagline, date, payday figure; the overdue count is 16 sp in the first of three equal counters | Lead with an overdue row when there is one | M |
| UX42 | Minor | Icons (4.2) | In-page glyphs, ✓ / ! / ● / ○ / › | C: stroke 1.05–1.8 dp against the bar's 2 dp; ✓ is missing from the font and falls back | Constant 2 dp stroke; glyph paths instead of characters | S |
| UX43 | Minor | Feedback within 100 ms (4.1), motion (4.3) | Filled buttons, overlay and counter buttons, disclosures | C: 0.9 opacity on press; three button styles not based on `BaseButton`; state changes snap | Pressed opacity about 0.75 or the ripple; 160 ms disclosure motion | S |
| UX45 | Minor | Type scale (3.4) | Calendar day count; off-scale sizes | C: 10 sp "1 due" is below the 12 sp floor; six sizes off the 26/20/16/14/12 scale | 12 sp count; map 13/15/17 onto the scale | S |
| UX46 | Minor | Empty states (4.1) | Dashboard and Dues first run, category picker | C: "Tap Add in the bottom bar" with no button | "Add a due" button; "Clear search" | S |
| UX47 | Minor | Signifiers (3.1), Jakob (§2) | Repeat, Notes, readiness disclosures; Type picker | C: + / − for expand; a right chevron on a drop-down | Down/up chevrons; a down chevron on every picker | S |
| UX48 | Minor | Typography at large font (3.4) | Root headings at 130% and 200% | Measured in a browser with the app font: "today." and "you." alone on the last line | `BreakStrategy = Balanced` on headings | S |
| UX50 | Minor | Dark mode (3.6) | Dark theme roles | C: one lime for Primary, Accent, Focus and Info; the selected segment is darker than its track; the brand tile is 1.51:1 | Softer tint for links and selection; raised selected segment | M |
| UX51 | Minor | Overlays (4.4), labels (4.2) | Delete, Discard and Import dialogs; Type sheet | C: unthemed AlertDialog; Delete not destructive-coloured; the text says "You cannot undo this in the app" (`DueEditViewModel.cs:327`) while deleting offers Undo | Dialog theme overlay; correct the wording | S |
| UX52 | Minor | Primary action (4.2), goal-gradient (§2) | Details "Mark as paid"; Settings Save; Dues no-match | C: Mark as paid comes after five fact rows; Save is always enabled; two "Reset filters" at once | Move Mark as paid under the status; Save enabled only when changed | M |
| UX58 | Minor | Jakob (§2), Fitts (§2) | Mark a due paid | C: Dues row → Details → "Mark as paid" → Back is 3 taps; there is no row-level action. Task apps users know (Google Tasks) complete an item in place with Undo | Product decision: a row action with the existing Undo snackbar. Until then, UX52 shortens the Details path | L |
| UX59 | Polish | Serial position, Jakob (§2) | Bottom bar order | C: the app opens on Dues, the 4th of 5 slots (`AppShell.xaml:10–12`; PRD F02 "Dues remains the initial root"). Bottom navigation usually starts on the first item. The "Home" caption proposal makes this sharper (NQ3) | Decide together with NQ3: move Dues first, or start on the first tab | M |
| UX60 | Polish | Miller (§2) | Dues list | C: one date-sorted list under "All"; Dashboard chunks into "Needs attention" and "A little further ahead", but Dues does not | Status section headers in Dues when the filter is All | M |
| UX61 | Polish | Peak-end (§2) | Dashboard "all clear" | C: when nothing is overdue or due today, the page shows a 14 sp caption, "Nothing overdue or due today." (`DashboardPage.xaml:109`). The best moment of the main task is not designed | A small success-tinted row with a check glyph, using the existing Paid tokens | S |
| UX62 | Polish | Overlays: snackbar duration (4.4) | All information snackbars | C: `InformationMs = 3000` (`AndroidMessageHost.cs:21`), below the brief's 4 s minimum; Undo is 5000 ms and passes. Android's accessibility timeout lengthens both | 4000 ms | S |
| UX63 | Polish | Fitts: destructive placement (§2, 4.2) | Reminders footer | C: "Disable" sits beside "✓ Save schedule" in equal columns with a 12 dp gap (`ReminderSettingsPage.xaml:150–154`). Disabling is reversible, so this is not data loss | Move Disable into the schedule card as a text action | S |
| UX64 | Polish | Labels (4.2) | Dashboard, Dues, Settings, Reminders error rows | C: "Refresh / Retry" pairs two verbs with a slash | "Try again" | S |
| UX65 | Polish | Dark mode: launch (3.6) | App launch | C: one splash colour, #253C20, for both themes (`DueDateChecker.App.csproj:29`). A light-mode launch goes from dark green to #F8F9F5. Not seen on a device | Per-theme splash background in `values-night` | S |
| UX44 | Polish | Spacing scale (3.3) | All pages | C: about 40 of 140 spacing values off the 4-unit grid | Snap to 4/8/12/16/20 | M |
| UX49 | Polish | Radius set (Aesthetic-usability, 3.3) | All pages | C: 9 radii in use against 3 tokens | Inner = outer − padding; 10/14/22/pill | M |
| UX53 | Polish | Optical balance (4.2) | Bill type icon, status glyphs, counters | C: the Bill icon is 12 units wide against 16–18; glyphs come from two fonts | Widen Bill; glyph paths; baseline alignment | S |
| UX54 | Polish | Elevation scale (3.7) | Bar 6, disc 12 | C: DESIGN contradicts the renderer and itself | Reconcile the rule text | S |

## 3. Top 5 by impact per effort

1. **UX36:** show the loading row only on the first load of Dashboard and Dues. This is the copy of the Calendar fix and removes the jump on every tab return.
2. **UX37:** lay the existing `OverlayButton` over Dashboard rows and the Reminders row, so they ripple and TalkBack announces them as buttons.
3. **UX56:** raise four button styles from 44 to 48 dp, which also brings the code back in line with DESIGN's own rule.
4. **UX57:** accept pasted amounts with a leading ₱ or PHP and thousands commas, and show them back canonically. The prototype's logic is already reviewed.

Update, the same day: after the user asked to "add the top 5 fixes to prototype first", these five are [round 5 of the decision lab](../../prototypes/design-exploration/index.html#ux-decisions) ([spec](../../specs/ux-improvements-5/spec.md)). The lab orders by impact, so UX38 ranks third there.
5. **UX38:** add a `borderStrong` token for tappable card edges in light mode, which fixes the only failing contrast pair.

## 4. Passed checks

**Laws of UX (§2)**
- Jakob: Back from Dashboard, Calendar and Settings returns to the start tab (`AppShell.xaml.cs:118`), as Material expects. The gear, bell and trash icons keep their usual meanings.
- Hick:
  - Dues has 5 status chips plus a Type picker and search.
  - The Type sheet has 4 options and the Repeat picker 5 (`DueEditViewModel.cs:75`).
  - The 53 categories are grouped and searchable.
  - Settings has 3 theme and 2 week-start options.
  - Every screen has a nameable next step.
- Fitts: the Add disc is 56 dp, bottom-centre, in the thumb zone. Delete sits in the editor header, far from the sticky Save.
- Doherty, partly: Calendar builds its month grid once and only redraws changed days.
- Miller:
  - money is always `₱N2` with thousands separators, and dates `dd MMM yyyy`;
  - the editor shows 6 fields, with Repeat and Notes collapsed;
  - the Dashboard chunks dues into two labelled groups.
- Goal-gradient: the Dashboard's "1/7 Paid" counter and progress bar.
- Peak-end:
  - after Save: "Due saved." / "Changes saved." / "Saved. Next one added for …";
  - after Delete: "Due deleted." with Undo, then "Due restored.";
  - Mark as paid becomes "Mark as unpaid" in place;
  - errors say what failed and offer a retry.
- Tesler: next occurrences, twice-a-month days, payday periods and Manila "today" are computed by the app, not the user.
- Zeigarnik: a dirty editor asks "Discard changes?", and resuming keeps unsaved input (PRD F02).

**Visual foundations (§3)**
- Every text token is at least 5.76:1 in light and 7.10:1 in dark.
- Status never relies on colour alone: the word and a glyph always show (WCAG 1.4.1). This matters because the status colours merge for colour-blind users:

  | Pair | Original | Deuteranopia | Protanopia |
  |---|---|---|---|
  | Danger #AE2638 vs success #166534 (light) | 1.06:1 luminance, RGB distance 165 | distance 26 | distance 30 |
  | Danger vs success (dark) | — | distance 18 | distance 55 |

  The words carry the meaning, so this passes.
- One type family in four real weights, with text scaling to 200%. Inputs keep visible labels, and placeholders are examples only. "Required fields are marked."
- Dark mode follows the system with an in-app System / Light / Dark override (`SettingsViewModel.cs:10`). Surfaces are dark green-grey, not black.

**Components and behaviour (§4)**
- Forms:
  - validation runs on blur;
  - on Save, focus moves to the first error and the error is announced (`DueEditPage.xaml.cs:187–198`);
  - repeat Saves are blocked while busy (`_handlingAction || IsBusy`).
- The delete confirmation names the due, and its button says "Delete".
- The snackbar sits above the bar, holds one Undo, is announced politely and is themed per mode.
- The sticky Cancel/Save sits above the keyboard.

## 5. Not measured

| What | What would measure it |
|---|---|
| Tap-to-feedback and screen-change times, Calendar and Dashboard switches, cold start | Release build on a mid-range phone; Perfetto trace or a 60 fps screen recording counting frames from touch-up |
| Rendered target sizes (MaterialButton insets may differ from `MinimumHeightRequest`) | Android Layout Inspector or the Accessibility Scanner |
| Worst frame during transitions | Perfetto / `adb shell dumpsys gfxinfo` on the Release build |
| Ripple on `OverlayButton`, `CounterButton`, `LinkButton`; Dues selection tint | Pressing them on a device |
| TalkBack names for rows, the bar and dialogs; focus return after dialogs | TalkBack walk-through |
| Splash-to-page flash in light and dark | Cold launch in each theme, recorded |
| Whether Gboard's numeric keypad offers "," or "₱" in the Amount field | Typing on a device |
| Whether drafts survive process death | Developer option "Don't keep activities", then return to the editor |
| Layout at 320 dp and at 200% font on every screen, both themes | Emulator or phone screenshots |
