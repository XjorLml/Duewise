# UX improvements from the 2026-12-14 review

Status: **options recorded and drawn in the decision lab on 2026-12-14. UX36–UX38 decided (option A) and implemented the same day through [round 5](../ux-improvements-5/spec.md); UX42 decided in the asset refresh; UX39–UX41 and UX43–UX54 took option A on 2026-12-15 and are implemented natively, with phone checks pending.**

The user asked for a craft audit on 2026-12-14 ("now audit the entire for" eleven UI principles and seven details), then said "add to prototype first for review". The findings, evidence and limits are in the [UX review](../../docs/delivery/UX-REVIEW-2026-12-14.md). Each finding's approach is in its [recommendations](../../docs/delivery/UX-REVIEW-2026-12-14.md#recommendations-by-value). This spec lists the choices and how the lab presents them.

Nothing here changes an approved rule. [PRD](../../docs/PRD.md) and [DESIGN](../../docs/DESIGN.md) change only after the user decides an item; until then the current rules stay in force.

## Decision log

When the user pastes the lab export, record each choice here: ID, choice, whether it matches the recommendation, and the rule it changes.

On 2026-12-14, after round 5 showed UX36–UX38 next to UX56 and UX57, the user wrote "implement all recommended options". It was taken to mean round 5's five recommendations, and the reply said so. No lab export was pasted. Round 4's other recommendations (UX39–UX54) were not taken as decided then.

On 2026-12-15 the user asked "how about the Undecided options in the decision lab", saw the open items of rounds 2 and 4 with their recommendations, and answered "go with the recommendations". No lab export was pasted. The rows for UX39–UX41 and UX43–UX54 record that answer.

| ID | Choice | Matches the recommendation | Rule changed |
|---|---|---|---|
| UX36 | A. Loading row on first load only (Dashboard and Dues) | Yes | None; [SDD](../../docs/SDD.md) page table records `ShowLoading` |
| UX37 | A. Native button over each row (Dashboard rows, Settings → Reminders) with a pressed tint; Dues selection tint restored | Yes | [DESIGN](../../docs/DESIGN.md) §7 state contract and §9 press: `pressedTint` under an `OverlayButton` |
| UX38 | A. `borderStrong` (#848E88 light, #64716B dark) on tappable cards only | Yes | DESIGN §3 colour tokens and contrast table |
| UX39 | A. Tabular figures for every number (labels, amount field, date, time and list pickers) | Yes | DESIGN §4 |
| UX40 | A. Outer 2 dp focus ring with a 2 dp page-colour gap, drawn by an Android Button mapping | Yes | DESIGN §9 and §7 state contract |
| UX41 | A. Overdue first as one tinted row ("N overdue · ₱x ›"); the tagline was already gone through DG1 | Yes | PRD recommended options; DESIGN Dashboard |
| UX43 | A. Pressed 0.75, 160 ms disclosure motion, confirm haptic on Mark as paid | Yes | DESIGN §9 |
| UX44 | A. 4-unit grid; 20 between root-page sections | Yes | DESIGN §5 and the UX44 row |
| UX45 | A. 13 → 12 or 14, 15 → 16, 17 → 16 semibold, named 34 sp `typography.amount`, calendar count 12 sp | Yes | DESIGN §4 |
| UX46 | A. "Add a due" in the Dashboard and Dues first-run cards; "Clear search" in the category picker | Yes | DESIGN empty states |
| UX47 | A. Down chevrons on collapsible rows (turning up) and on every picker; the date keeps its calendar icon | Yes | DESIGN inputs and pickers |
| UX48 | A. Balanced breaking for Heading1–3 | Yes | DESIGN §4 |
| UX49 | A. Radii 10, 14, 22 and pill (computed), inner = outer − padding; the glass bar keeps its decided 26 | Yes | DESIGN §5 |
| UX50 | A. Lime for actions and selection only; `softAccent` for links, selected segment text and icons; lighter dark `surfaceRaised` for the selected segment. Brand tile unchanged (needs the brand owner) | Yes | DESIGN §3 |
| UX51 | A. Themed Material dialogs, red Delete and Discard, current type marked, true Delete wording | Yes | PRD recommended options; DESIGN Dialogs |
| UX52 | A. Mark as paid under the status; Settings Save enabled only with changes plus "Unsaved changes"; one Reset filters | Yes | PRD F04 presentation; DESIGN Details and Settings |
| UX53 | A. Bill glyph 16 units wide; counters baseline-aligned (drawn status marks came with UX42) | Yes | DESIGN §6 |
| UX54 | A. Record the shipped shadows: bar card elevation 6, disc 12 | Yes | DESIGN §5 |
| UX42 | A. 2 dp lines at every size and drawn check and status marks. Decided 2026-12-14 in the [asset refresh](../asset-refresh/spec.md#decision-log), where the user wrote "go with A for both" to the plan's two questions (this option and the button option) | Yes | [DESIGN](../../docs/DESIGN.md) §6 iconography and §7 buttons and status badges |


## Options

The first option in each row is the recommendation; the lab draws today's app next to every option.

| ID | Choice (recommended first) | Rule to update when decided |
|---|---|---|
| UX36 | **A. Loading row on first load only** (Dashboard and Dues, as Calendar). B. Thin progress line after 150 ms. | None |
| UX37 | **A. Native button over each row** (Dashboard rows, Settings → Reminders; Dues selection tint restored). B. Chevron on rows. C. Keep. | DESIGN §7 state contract (confirms it) |
| UX38 | **A. `borderStrong` (#848E88) on tappable cards only.** B. Darker `border` everywhere. C. Keep. | DESIGN §3 colour tokens |
| UX39 | **A. Tabular figures for every number.** B. Tabular in lists only (hero proportional). | DESIGN §4 typography |
| UX40 | **A. Outer focus ring with a gap.** B. Separate (blue) focus colour. | DESIGN §3 `focus`; §7 state contract |
| UX41 | **A. Overdue first when there is any; tagline removed.** B. Smaller tagline only. C. Keep. | DESIGN Home / dashboard (as built) |
| UX42 | **A. 2 dp lines at every size and drawn check/status marks.** B. Even lines, keep typed marks. | DESIGN §6 iconography |
| UX43 | **A. Pressed 75 %, 160 ms disclosure motion, confirm haptic on Mark as paid.** B. Stronger press only. | DESIGN §9 interaction and motion |
| UX44 | **A. Snap spacing to the 4-unit grid; 20 between page sections.** B. Keep. | DESIGN §5 base grid |
| UX45 | **A. The scale plus a named 34 sp amount; calendar count 12 sp.** B. Calendar count only. | DESIGN §4 type scale |
| UX46 | **A. "Add a due" in first-run cards; "Clear search" in the category picker.** B. Keep. | DESIGN §7 empty states (confirms it) |
| UX47 | **A. Down chevrons on collapsible rows and every picker.** B. Keep. | DESIGN §7 inputs and pickers |
| UX48 | **A. Balanced breaking for headings.** B. Keep. | DESIGN §4 typography |
| UX49 | **A. Four radii (10, 14, 22, pill) with inner = outer − padding.** B. Keep. | DESIGN §5 radius tokens; §7 chips and badges |
| UX50 | **A. Lime for actions and selection only; softer links and icon tints; raised selected segment.** B. Keep. The brand tile on dark needs the brand owner. | DESIGN §3 dark palette; §2 brand mark |
| UX51 | **A. Themed Android dialogs; current type marked; true Delete wording.** B. Fix the Delete wording only. | DESIGN §7 dialogs; delete copy |
| UX52 | **A. Mark as paid under the status; Settings Save enabled only with changes; one Reset filters.** B. Details only. C. Keep. | DESIGN Details and Settings; PRD F04 Save presentation (UX25) |
| UX53 | **A. Wider Bill icon, drawn status marks, baseline-aligned counters.** B. Keep. | DESIGN §4 and §6 |
| UX54 | **A. Record what ships (bar elevation 6, disc 12).** B. Flatten the bar. | DESIGN §5 shadows; §7 bar and disc |

UX51 also records a copy defect found while drawing the lab: the Delete confirmation says "You cannot undo this in the app" ([`DueEditViewModel.DeleteConfirmationMessage`](../../src/DueDateChecker.App/ViewModels/DueEditViewModel.cs)), although deleting shows "Due deleted." with Undo ([`DeletionUndo`](../../src/DueDateChecker.App/Services/DeletionUndo.cs)). Option B fixes only that sentence.

## Shared acceptance rules

- Each decided item updates its DESIGN (or PRD) rule before or with the implementation, and keeps status never depending on colour alone, 200 % text support and the 48 dp target rule.
- Code changes are verified at the boundary the [test plan](../../docs/delivery/TEST-PLAN.md) names; visual items also need an emulator or phone check, recorded separately from builds and unit tests.

## HTML decision lab

Round 4 is in the **UX decisions** tab of the [design exploration prototype](../../prototypes/design-exploration/index.html#ux-decisions). It opens by default; rounds 2 and 1 stay as they were.

| ID | Scenario |
|---|---|
| DL14 | A bare `#ux-decisions` opens round 4 at UX36. The round switch lists rounds 4, 2 and 1, and the sources link to the 2026-12-14 review, this spec and the [plan](plan.md). Later the same day, [round 5](../ux-improvements-5/spec.md#html-decision-lab) became the default (DL19). Round 4 now opens from the switch or a bare round 4 ID, and its UX36–UX38 choices are shared with round 5. |
| DL15 | Close-ups marked "Actual size" draw 1 dp as 1 CSS px in the app's bundled Plus Jakarta Sans. In UX39, today's hero changes width between ₱12,850.00 and ₱11,111.00 while option A keeps it and lines up the row amounts. In UX48, a 320 px column at 130 % text leaves "today." and "you." alone on the last line today, and balanced breaking does not. |
| DL16 | Each option's drawing shows only the change it describes: tabular figures (UX39), 2 dp lines and drawn checks (UX42), the outer focus ring (UX40), balanced headings (UX48), and the true Delete wording (UX51). The bottom bar has no Add caption. |
| DL17 | Every round 4 decision renders today plus each option without page overflow at 1440 px and 390 px. |
| DL18 | Choices, notes and export work per round as in rounds 1–2, with their own browser key (`duewise.ux-decisions.r4.v1`) and a `duewise-ux-decisions-round4.md` export. |

The drawings are illustrations, not captures of the running app; dialog appearance (UX51) is approximate until checked on a phone.

## Out of scope

The glass tab bar and transitions ([GQ1–GQ4](../glass-nav-transitions/spec.md)) are decided separately. Open findings from earlier rounds (UX17, UX20, UX21, UX23, UX26, UX27, UX31, UX34, UX35) are not re-ranked here.
