# UX improvements round 4 task tracking

See the [spec](spec.md) for the options and the [plan](plan.md) for order and approach. Status 2026-12-14: findings recorded, options drawn in the decision lab. UX36–UX38 decided (A) and implemented through [round 5](../ux-improvements-5/tasks.md#native-implementation--2026-12-14); the rest decided (A) on 2026-12-15 and implemented below.

## Planning — 2026-12-14

- [x] Record the craft review with evidence and limits ([UX review 2026-12-14](../../docs/delivery/UX-REVIEW-2026-12-14.md)).
- [x] Write options with a recommendation, the rule each would touch, scores and waves ([spec](spec.md), [plan](plan.md)).
- [x] Correct UX48 after measuring in the app font: no heading wraps at 100 % text; one-word last lines appear at 130 % and 200 %.

## HTML decision lab — 2026-12-14

- [x] Add round 4 (UX36–UX54) to the **UX decisions** tab, opening by default, with actual-size close-ups in the app font ([DL14–DL18](spec.md#html-decision-lab)).
- [x] Node data tests: `node --test tests/decision-lab.test.cjs` → 10 passed (rankings of rounds 1, 2 and 4 against their plans, drawings, decided marks, per-round export, and the round 4 close-ups' measured differences). Other prototype unit tests still pass: essential 3, model 8, notification 4, catalog 6. Agent-observed 2026-12-14.
- [x] Browser checks (`EDGE_PATH=<chrome-headless-shell> node tests/browser-check.cjs`, Linux/WSL2, agent-observed 2026-12-14):
  - The decisions flow passed: default round 4, and in the app font the hero width and tabular amounts (UX39) plus one-word last lines at 130% and 200% versus balanced lines (UX48). Every decision rendered at 1440 px and 390 px; per-round storage and export work.
  - Full suite: all six groups passed on the second run, ending with the known `validate()` runtime error that was already in the baseline. The first run timed out once in the unrelated essential-editor flow.
- [x] Visual review of the generated screenshots; fixed during review: a faint progress line (UX36), a clipped "Dashboard" label, a wide gap beside the drawn "!" (UX42) and a radius zoom that hid the mismatch (UX49).
- [x] The user decided without a lab export ("implement all recommended options" on 2026-12-14 for UX36–UX38, "go with the recommendations" on 2026-12-15 for the rest); recorded in the [decision log](spec.md#decision-log).

Limits: drawings are illustrations, not captures of the running app; the lab is browser-only evidence and changes no production behavior.

## Wave 10 — feel and feedback

- [x] UX36 decided: A (2026-12-14). Implemented in [round 5](../ux-improvements-5/tasks.md#native-implementation--2026-12-14).
- [x] UX37 decided: A (2026-12-14). Implemented in round 5.
- [x] UX39 decided 2026-12-15: A.
- [x] UX42 decided 2026-12-14: A, in the [asset refresh](../asset-refresh/spec.md#decision-log).
- [x] UX48 decided 2026-12-15: A.

## Wave 11 — system tokens and styles

- [x] UX38 decided: A (2026-12-14). Implemented in round 5.
- [x] UX40, UX43, UX44, UX45, UX46, UX47 decided 2026-12-15: A.
- [x] UX49, UX50, UX51, UX53, UX54 decided 2026-12-15: A.

## Wave 12 — page decisions

- [x] UX41 decided 2026-12-15: A.
- [x] UX52 decided 2026-12-15: A.

## Native implementation — 2026-12-15

- [x] DESIGN 2.8.0 [recommended options](../../docs/DESIGN.md#recommended-options-2026-12-15), with §3 tokens, §4, §5 radii and shadows (UX54), §9 and Dialogs updated in place; PRD, SDD and TEST-PLAN sections.
- [x] UX39, UX48, UX40: Android Label, Entry and picker mappings (`tnum`, balanced headings) and `FocusRing`.
- [x] UX41, UX46: Dashboard overdue lead row; "Add a due" on the Dashboard and Dues first-run cards; "Clear search".
- [x] UX43, UX47: `Motion` (disclosures, confirm haptic), pressed opacity 0.75, down chevrons on collapsibles and pickers.
- [x] UX44, UX45, UX49, UX50: spacing, type sizes, radii with `PillShape`, `softAccent` and dark `surfaceRaised`.
- [x] UX51: Android dialog theme, `Dialogs.ConfirmAsync`, Type sheet mark, Delete wording.
- [x] UX52: Mark as paid under the status, Settings `HasChanges`, one Reset filters.
- [x] UX53: Bill glyph widened; counters as one baseline-sharing label.
- [x] Tests: App `RecommendedOptionsTests`.
- [ ] Emulator or phone checks ([TEST-PLAN](../../docs/delivery/TEST-PLAN.md#recommended-options-verification-ux17ux54) steps 2 and 4–9), including TalkBack, a D-pad for UX40 and dialogs in both themes.

