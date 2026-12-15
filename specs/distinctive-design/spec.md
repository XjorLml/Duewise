# Distinctive design: less generic copy, prototype page and brand

Status: **Decided and implemented in source 2026-12-15: DG1 A, DG3 A, DG4 A1, DG2 A, plus DG5. Not built for Android or checked on a phone.** See the [decision log](#decision-log). Approach and order: [plan](plan.md). Progress: [tasks](tasks.md).

## Origin

On 2026-12-15 the user asked to "rate the moderness and ai slop of the design". The agent reviewed screenshots of the live prototype's Dashboard and Dues phone screens, the page around them, and the new [asset refresh](../asset-refresh/spec.md) mark. Its ratings:

| Part | How modern | How much AI slop |
|---|---|---|
| App UI | 7.5/10 | Low, 3/10 |
| Prototype page around the phone | 7/10 | High, 7/10 |
| Logo | 6/10 | Medium, 5/10 |

These are the agent's judgement, not a measurement or a user study. The user then asked: "create a plan to improve these areas to avoid genericness".

What already works against a generic feel, and must be kept:

- real Philippine detail (₱ with centavos, Asia/Manila dates, PLDT-style billers);
- honest states ("1/7 Paid", "1 without an amount, excluded");
- the status word always beside its colour;
- decisions backed by audits.

## Findings

| ID | Finding | Where |
|---|---|---|
| DG1 | **Marketing voice in page titles.** The root headings are taglines ending in full stops: "A clear plan for today." (Dashboard), "Your dues." (Dues), "A date for everything." (Calendar), "Make it feel like you." (Settings), "A gentle nudge." (Reminders). Some subtitles and empty states use the same two-fragment rhythm: "A few preferences. A clearer routine.", "Find your day. See what's on it.", "Nothing due. A little breathing room." [DESIGN's voice table](../../docs/DESIGN.md#ux-review-decisions-2026-11-06) asks for calm, direct and specific copy, but has no rule for titles. | `DashboardPage.xaml:13`, `DuesListPage.xaml:19`, `CalendarPage.xaml:16`, `SettingsPage.xaml:15`, `ReminderSettingsPage.xaml:15`, plus empty-state and subtitle labels; the prototype's `app.js` |
| DG2 | **Generated-page styling around the prototype phone:**<br>• a sans-serif headline with one serif italic phrase ("Less noise. More *financial calm.*");<br>• letterspaced eyebrow labels ("FOCUS / PHILIPPINE DUES", "YOUR CALL");<br>• a dot before an eyebrow;<br>• a giant serif "A";<br>• "Revolut × Wise · interpreted";<br>• two-fragment taglines ("Sticky actions. Room to focus.", "Make it your Duewise."). | `prototypes/design-exploration/index.html`, `styles.css` |
| DG3 | **A familiar combination.** Forest or sage green with a lime accent and Plus Jakarta Sans is close to what app generators produce by default. No single element is wrong; there is no element Duewise owns. | DESIGN §3–§4 |
| DG4 | **A literal logo.** A calendar with a check is the expected mark for a due-date app. Generating concepts in Gemini pulled it towards the average. The coral dot is its only distinctive part. | DESIGN §2, `brand_mark.svg` |
| DG5 | **Prototype behind the app.**<br>• The prototype header still shows the old typed ✓ tile, not the asset-refresh mark.<br>• Rows still type "! Overdue".<br>• At phone width, the Dues filter chips wrap and leave "Paid" alone on a second row. Whether the native chips also wrap has not been checked. | `index.html`, `app.js`, `styles.css` |

## Options

The first option in each row is the recommendation. Nothing changes until the user chooses.

| ID | Options (recommended first) | Rule affected when decided |
|---|---|---|
| DG1 | **A. Plain titles, live facts below.** Titles become nouns: "Today", "Dues", "Calendar", "Settings", "Reminders". The subtitle carries data instead of a slogan: "Wed 4 Nov · ₱15,099.50 due this month", "7 active · 1 overdue". Empty states state facts ("Nothing due before 30 Nov."). No full stop after a title.<br>B. Keep sentence titles, but drop the full stops and rewrite each to say something specific ("4 dues this week").<br>C. Keep today's copy. | DESIGN voice table (add a "Plain" row for titles) and §8 screen specifications. App tests that pin copy. |
| DG2 | **A. Plain review page.** A functional title ("Duewise — design review"); sections labelled by what they do ("Screen", "Theme", "Notes", "Export"); no eyebrows, serif accent, giant letter or brand comparison.<br>B. Keep the layout and change only the copy and the logo.<br>C. Keep. | None: the prototype is non-normative. DESIGN's exploration register records it. |
| DG3 | **A. One owned signature, palette kept.** Make the coral dot Duewise's due-date marker and nothing else: the dot on a calendar day that has a due, beside the next due's date on Dashboard, and in the logo. Add one typographic habit: centavos set smaller and lighter than pesos ("₱15,099.50"), always tabular. This needs a token check, because coral is not a status colour today and must not carry status alone.<br>B. Change the heading typeface to a less common, locally bundled family. This changes the DESIGN §4 one-family rule and the brief's no-new-fonts rule.<br>C. Keep. | A: DESIGN §3 (coral's role), §4 (amount style), §7 calendar grid. B: DESIGN §4. |
| DG4 | **A. Give the mark one idea of its own, drawn as concepts first.** Three concepts in the prototype:<br>1. the coral dot sitting *on* a calendar date cell (the due date), with the check kept;<br>2. a check whose long stroke reads as the ₱ stem;<br>3. a lowercase "d" monogram with the dot.<br>Each is checked at 16–192 px in both themes before any choice.<br>B. Keep the asset-refresh mark. | DESIGN §2 (shape rules: at most three shapes, no letters or numbers in the app icon; concept 3 would need that rule changed) |
| DG5 | **No decision needed.** Bring the prototype in line with the app: the asset-refresh mark in the header, and drawn status marks in rows. Fix the chip wrap at 320–390 px: a single scrolling row, or tighter chip padding within the 48 dp minimum. | None for the mark and status marks. The chip fix needs a choice if it changes chip anatomy (DESIGN §7). |

## Decision log

| Date | Decision | Source | Rule changed |
|---|---|---|---|
| 2026-12-15 | DG1 A, DG3 A, DG4 A1 (concept 1, the dot is the due date) and DG2 A: the recommended option of each round 6 decision | User: "go with the recommended options", after the [round 6 lab](../../prototypes/design-exploration/index.html#ux-decisions) was shown. No lab export was pasted. | DESIGN [distinctive design decisions](../../docs/DESIGN.md#distinctive-design-decisions-2026-12-15), §2, §3, §4, voice table, calendar grid, §8 note |

Choices made while implementing, within the chosen options:

- **Live facts.** The facts are the ones drawn in the lab. The Dashboard caption repeats the total shown just below it, and the Calendar caption repeats the month heading under it. Both follow the drawing; a different fact can replace either.
- **Dues fact wording.** Edge cases read "1 unpaid", "All paid" and "No dues yet".
- **Dot on a selected day.** It gets a 9 dp `onPrimary` ring, because coral on the dark theme's lime is only 2.75:1.
- **Centavo scale.** 62 %, measured from the lab drawing.
- **Prototype.** The Focus direction also mirrors DG1 and DG3, so the prototype does not fall behind the app again (DG5).

## Acceptance scenarios

| ID | Scenario | Verification |
|---|---|---|
| DG01 | The HTML decision lab shows DG1–DG4 with today's design next to each option, in light and dark, at 320 and 390 px. Recommendations come first. Choices and notes export as in earlier rounds. | Browser flow and screenshot review |
| DG02 | (DG1 A, if chosen) Every root page title is a noun with no full stop. Each subtitle states at least one live fact (a date, a count or an amount) taken from the page's own data. No title or empty state uses the two-fragment tagline pattern. | App tests on ViewModel text; phone at 100% and 200% text; TalkBack reads each title as a heading |
| DG03 | (DG2 A, if chosen) The prototype page has no eyebrow labels, serif-accent headline, giant letter or brand comparison. Every control still works. | Browser flows; screenshot review |
| DG04 | (DG3 A, if chosen) The coral dot appears only where a due date is marked. It is never the only cue for a status. Centavos render smaller and lighter, with tabular figures, wherever an amount appears. | Contrast table updated; app tests on formatting; phone review |
| DG05 | (DG4 A) Each logo concept is drawn at 16, 24, 32, 48 and 192 px in both themes, with today's mark beside it. No concept is adopted without the user's choice. | Browser screenshots |
| DG06 | (DG5) The prototype header shows the asset-refresh mark. Rows draw their status marks. The Dues chips do not leave a lone chip on a second row at 390 px. | Browser flows at 320 and 390 px |

## Open questions

1. **Filipino or Taglish copy.** Should any copy use Filipino or Taglish (for example in empty states or reminders)? That would be a strong signal against a generic feel, but it is a product and audience decision this spec does not make.
2. **How much warmth to keep.** DG1 A removes most of the warm sentences. Should one place keep a warmer line, for example the all-paid empty state?
3. **Coral in the token system.** Answered by choosing DG3 A on 2026-12-15: coral is the due-date marker, never alone and never a status ([DESIGN](../../docs/DESIGN.md#distinctive-design-decisions-2026-12-15)). The larger DG4 A1 dot covers 2.41 % of the tile (radius 54 × 0.739 ≈ 39.9 px on a 456 px tile), within the 8 % coral limit.
