# UX improvements, round 5: the top five fixes from the Laws of UX audit

Status: **HTML decision lab added 2026-12-14. All five recommended options (A) chosen and implemented in the app the same day; not yet built for Android or checked on a phone.** The [Laws of UX audit](../../docs/delivery/UX-AUDIT-LAWS-2026-12-14.md) named five fixes with the most impact for the least effort. On 2026-12-14 the user asked: "add the top 5 fixes to prototype first". Progress: [tasks](tasks.md); ranking and verification: [plan](plan.md).

## Scope

| ID | Fix | Owner of the decision |
|---|---|---|
| UX36 | No loading flash on return to Dashboard and Dues | [Round 4](../ux-improvements-4/spec.md#options) (shared here) |
| UX37 | Rows that respond to a tap | Round 4 (shared here) |
| UX38 | Card edges you can see in light mode | Round 4 (shared here) |
| UX56 | Tap areas of 48 dp | This spec |
| UX57 | Amounts pasted as they are written | This spec |

UX36–UX38 are the round 4 decisions, unchanged. Round 5 shows them again next to the two new ones, and a choice or note made in either round is the same record. Their options, rules affected and verification stay in [round 4](../ux-improvements-4/spec.md).

## Decision log

On 2026-12-14 the user wrote "implement all recommended options". It was taken to mean option A for all five decisions in this round, and the reply said so. No lab export was pasted. UX36–UX38 are recorded in the [round 4 decision log](../ux-improvements-4/spec.md#decision-log).

| ID | Choice | Matches the recommendation | Rule changed |
|---|---|---|---|
| UX56 | A. 48 dp minimum for `FilterChip`, `LinkButton`, `CounterButton` and `OverlayButton` (and `CounterCard`); Calendar month arrows 48 × 48 dp, 8 dp apart | Yes | None: the code now meets DESIGN's 48 dp rule |
| UX57 | A. A leading ₱ or "PHP " and three-digit grouping commas are accepted; blur shows the plain number; anything else ambiguous is refused with today's message | Yes | [PRD](../../docs/PRD.md#business-rules-and-validation) amount input rule (R02/R04) and the blur note in DESIGN [Native MAUI adoption for v1](../../docs/DESIGN.md#native-maui-adoption-for-v1). Correction: the options table below said "None", but the PRD rule did forbid grouping separators and currency symbols |


## Options

### UX56 — Tap areas of 48 dp

Today, four button styles in `Styles.xaml` have a 44 dp minimum: `FilterChip`, `LinkButton`, `CounterButton` and `OverlayButton`. That is below [DESIGN](../../docs/DESIGN.md)'s own rule of "48 dp minimum for buttons, fields and calendar dates". Calendar's previous and next arrows are 44 × 44 dp and 4 dp apart. The narrow day cells are the approved UX15 exception and are not in scope.

| Option | Change | Rule affected |
|---|---|---|
| **A (recommended)** | A 48 dp minimum in the four styles; month arrows 48 × 48 dp, 8 dp apart | None: the code meets DESIGN |
| B | Chips drawn 32 dp high inside a 48 dp tap area (the Material chip pattern); arrows as in A | DESIGN chip anatomy (visible height) |
| C | Keep 44 dp and change DESIGN to match | DESIGN touch targets |

### UX57 — Amounts pasted as they are written

Today `DueEditViewModel.TryGetAmount` accepts only `\A[0-9]+(?:\.[0-9]+)?\z`. A pasted "₱1,250.00" or a typed "1,250" is refused, although the error message does give an example.

| Option | Change | Rule affected |
|---|---|---|
| **A (recommended)** | Before checking, remove a leading ₱ or PHP and thousands commas (the reviewed `normalizeAmount` rule of the prototype's Essential editor); the field shows the plain number. Anything else ambiguous, such as "1 250", is still refused with today's message | None: the saved value keeps the PRD's exact-centavo rule |
| B | Stay strict, but when the cleaned value would be valid, say "Remove the ₱ sign and commas." and offer a "Use 1250.00" button | Editor error copy |
| C | Keep | None |

Note: the audit's first wording of the UX57 fix also stripped spaces. Option A deliberately keeps the narrower rule already reviewed in the prototype, so "1 250" is not guessed.

## HTML decision lab

Round 5 is in the **UX decisions** tab of the [design exploration prototype](../../prototypes/design-exploration/index.html#ux-decisions) and opens by default. Rounds 4, 2 and 1 follow.

| ID | Scenario |
|---|---|
| DL19 | A bare `#ux-decisions` opens round 5 at UX36. The switch lists rounds 5, 4, 2 and 1. The sources link to the audit, this spec and the [plan](plan.md), and shared decisions say they are also in round 4. A bare `#ux-decisions/UX37` opens round 4, which owns it. `#ux-decisions/r5/UX37` opens round 5, and moving within round 5 keeps the round in the hash. |
| DL20 | A choice and note on UX36–UX38 in round 5 are stored under round 4's key and appear in both rounds' exports. Clearing round 5 also clears them in round 4, and the message says so. |
| DL21 | UX56 draws tap areas at actual size as dashed outlines. Today: 44 dp chips, 44 × 44 dp arrows 4 dp apart. A: 48 dp and 8 dp. B: 32 dp chips inside 48 dp areas. |
| DL22 | UX57 has an accessible "Try it" field (labelled, `inputmode="decimal"`, outside the decorative drawings, with results in a polite live region) and six sample amounts. Results follow the app's rule (today), the prototype normalizer (A) and the offered fix (B): "₱1,250.00", "1,250", "PHP 850" and "₱ 12,000" are refused today, accepted by A and offered a fix by B; "1 250" is refused by all three; amounts round to centavos. |
| DL23 | In today's UX36 drawing the loading row replays its drop and collapse, and it stays still under reduced motion. UX37 option A's row tints while pressed; today's does not. Every round 5 decision renders without page overflow at 1440 px and 390 px. |

The drawings are illustrations, not captures of the running app. Tap areas are drawn from the style values; rendered sizes on the phone may differ by MaterialButton insets until measured.

## Out of scope

The other audit findings (UX39–UX55, UX58–UX65), native implementation before a decision, and any change to how amounts are stored or rounded.
