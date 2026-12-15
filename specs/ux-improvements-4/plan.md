# UX improvements plan, round 4

Order and approach for the [round 4 options](spec.md). Findings and evidence: [UX review 2026-12-14](../../docs/delivery/UX-REVIEW-2026-12-14.md); approaches: its [recommendations](../../docs/delivery/UX-REVIEW-2026-12-14.md#recommendations-by-value). The user took option A for every open item on 2026-12-15; see the [decision log](spec.md#decision-log).

## Ranking

Impact is reach × frequency × severity (1–3 each). The lab's data tests check this table.

| Rank | ID | Reach | Frequency | Severity | Impact | Effort | Wave |
|---:|---|---:|---:|---:|---:|---|---:|
| 1 | UX36 | 3 | 3 | 2 | 18 | S | 10 |
| 2 | UX37 | 3 | 3 | 2 | 18 | S | 10 |
| 3 | UX38 | 2 | 3 | 2 | 12 | S | 11 |
| 4 | UX39 | 3 | 3 | 1 | 9 | S | 10 |
| 5 | UX40 | 1 | 3 | 3 | 9 | M | 11 |
| 6 | UX41 | 3 | 3 | 1 | 9 | M | 12 |
| 7 | UX42 | 3 | 3 | 1 | 9 | S | 10 |
| 8 | UX43 | 3 | 3 | 1 | 9 | M | 11 |
| 9 | UX44 | 3 | 3 | 1 | 9 | S | 11 |
| 10 | UX45 | 2 | 2 | 2 | 8 | S | 11 |
| 11 | UX46 | 3 | 1 | 2 | 6 | S | 11 |
| 12 | UX47 | 3 | 2 | 1 | 6 | S | 11 |
| 13 | UX48 | 3 | 2 | 1 | 6 | S | 10 |
| 14 | UX49 | 3 | 2 | 1 | 6 | S | 11 |
| 15 | UX50 | 2 | 3 | 1 | 6 | M | 11 |
| 16 | UX51 | 3 | 1 | 2 | 6 | M | 11 |
| 17 | UX52 | 3 | 2 | 1 | 6 | M | 12 |
| 18 | UX53 | 3 | 2 | 1 | 6 | S | 11 |
| 19 | UX54 | 1 | 2 | 1 | 2 | S | 11 |

## Proposed waves

- **Wave 10, feel and feedback (code only, no rule change):** UX36, UX37, UX39, UX42, UX48. Each is a handler mapping, a style or a ViewModel flag; UX36 reuses the Calendar fix and its tests.
- **Wave 11, system tokens and styles (DESIGN update first):** UX38, UX40, UX43–UX47, UX49–UX51, UX53, UX54. Update DESIGN §3–§9 in one pass so tokens change together, then apply them to `Colors.xaml`, `Styles.xaml`, `Glyph.cs` and the Android theme.
- **Wave 12, page decisions:** UX41 and UX52 change page order or Save presentation and need DESIGN (and, for UX52, PRD F04) review.

## Dependencies

- UX39 and UX48 share one Android Label handler mapping; build them together.
- UX42 and UX53 both redraw glyphs; UX47's chevrons come from the same set.
- UX45's calendar count interacts with [UX34](../../docs/delivery/UX-REVIEW-2026-11-16.md#new-findings) (status dots); decide them together if UX34 is reopened.
- UX43's motion rule and the glass tab bar's GQ1–GQ4 should be decided together so DESIGN §9 changes once.

## Verification per item

- ViewModel changes (UX36, UX52): App unit tests at the ViewModel boundary, as `CalendarTests` did for the Calendar loading row.
- Visual items: an Android build, then emulator or phone screenshots at 100 %, 130 % and 200 % text in light and dark; TalkBack for UX37 and a hardware keyboard or D-pad for UX40. Record each as separate evidence in [STATUS](../../docs/delivery/STATUS.md).
