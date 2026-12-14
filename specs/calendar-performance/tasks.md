# Calendar rendering performance tasks

See the [spec](spec.md) and [plan](plan.md).

## Implementation — 2026-12-14

- [x] User request "fix the calendar lag first" (2026-12-14), after reviewing the source analysis.
- [x] `CalendarPage`: weekday labels and 42 day cells built once; per-cell diff; tap button recreated only when a cell's date changes (CP01, CP03, CP04).
- [x] `CalendarViewModel`: `Days` announced only when a day differs (CP02); `ShowLoading` for the first load only (CP05); XAML bound to it.
- [x] View-model tests for CP02, CP03 and CP05.
- [x] CalendarTests after the change: 26/26 passed, including the 3 new tests. Agent-observed 2026-12-14, Linux/WSL2, SDK 11.0.100, runtime 10.0.15.
- [x] Baseline before the change: App suite 337/337 passed (same environment).
- [ ] Full App suite after the change: started, not finished at commit time. An earlier attempt was cut off by a 20-minute timeout under heavy machine load, before any summary.
- [ ] Android Release build.
- [ ] Phone: Release build on the user's phone; Calendar tab switch, date taps and month changes feel smooth; `dumpsys gfxinfo` janky frames before and after; light/dark, today outline, selection, counts, TalkBack descriptions and week-start change (CP01, CP04, CP06).
