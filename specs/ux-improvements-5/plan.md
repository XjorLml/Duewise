# UX improvements plan, round 5

See the [spec](spec.md) and [tasks](tasks.md).

## Ranking

The lab orders decisions by impact (reach × frequency × severity, each 1–3), as in earlier rounds. All five have effort S, so this is also the order by impact per effort. The [audit](../../docs/delivery/UX-AUDIT-LAWS-2026-12-14.md#3-top-5-by-impact-per-effort) listed UX38 fifth on severity. By impact it ranks third.

| Rank | ID | Reach | Frequency | Severity | Impact | Effort |
|---|---|---|---|---|---|---|
| 1 | UX36 | 3 | 3 | 2 | 18 | S |
| 2 | UX37 | 3 | 3 | 2 | 18 | S |
| 3 | UX38 | 2 | 3 | 2 | 12 | S |
| 4 | UX56 | 3 | 3 | 1 | 9 | S |
| 5 | UX57 | 2 | 2 | 2 | 8 | S |

## Waves (if adopted)

- **Wave 10, feel and feedback:** UX36, UX37 and UX57. These are ViewModel and page changes with unit tests.
- **Wave 11, system tokens and styles:** UX38 and UX56. These are Colors.xaml and Styles.xaml changes with a DESIGN token review.

UX36–UX38 keep the waves and verification in the [round 4 plan](../ux-improvements-4/plan.md).

## Verification per item (native, after a decision)

- **UX56:** Layout Inspector or the Accessibility Scanner on a phone. Check that chips, links, counters and header icons are at least 48 × 48 dp, and that the month arrows are 48 × 48 dp, 8 dp apart. Check both themes, at 100% and 200% font.
- **UX57:** add ViewModel tests for:
  - "₱1,250.00", "PHP 850", "1,250" and "₱ 12,000", which are accepted with exact centavos;
  - "1 250", "1,25" and "12,34.5", which are refused with today's message;
  - "12.345", which rounds to 12.35.

  Then paste from a messaging app on the phone.

## Lab implementation (done 2026-12-14)

- `decision-lab.js`: `D5` reuses round 4's decision objects for UX36–UX38 with `shared:'r4'`. A shared decision reads and writes the owner round's store, `owner(d)` and `store(d)` route every choice, note, export and clear, and round-qualified hashes (`r5/UX36`) keep the round. UX56 is drawn by `targets5(mode)`. For UX57, `amount5()` draws the field, and `amountRules()` and `amountDemo()` drive the "Try it" field through the prototype's `DuewiseEssential.normalizeAmount`.
- `app.js` passes the whole hash tail to `DecisionLab.render`.
- Tests: `tests/decision-lab.test.cjs` covers the plan, shared IDs, the export, the drawings and the amount rules. `tests/decision-round5-flows.cjs` covers DL19–DL23, called from `decision-browser-flows.cjs`.
