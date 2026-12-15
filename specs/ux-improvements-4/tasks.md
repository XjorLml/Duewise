# UX improvements round 4 task tracking

See the [spec](spec.md) for the options and the [plan](plan.md) for order and approach. Status 2026-12-14: findings recorded, options drawn in the decision lab. UX36–UX38 decided (A) and implemented through [round 5](../ux-improvements-5/tasks.md#native-implementation--2026-12-14); the rest undecided.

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
- [ ] The user chooses in the lab and pastes the export; record it in the [decision log](spec.md#decision-log).

Limits: drawings are illustrations, not captures of the running app; the lab is browser-only evidence and changes no production behavior.

## Wave 10 — feel and feedback

- [x] UX36 decided: A (2026-12-14). Implemented in [round 5](../ux-improvements-5/tasks.md#native-implementation--2026-12-14).
- [x] UX37 decided: A (2026-12-14). Implemented in round 5.
- [ ] UX39 decided.
- [ ] UX42 decided.
- [ ] UX48 decided.

## Wave 11 — system tokens and styles

- [x] UX38 decided: A (2026-12-14). Implemented in round 5.
- [ ] UX40, UX43, UX44, UX45, UX46, UX47 decided.
- [ ] UX49, UX50, UX51, UX53, UX54 decided.

## Wave 12 — page decisions

- [ ] UX41 decided.
- [ ] UX52 decided.
