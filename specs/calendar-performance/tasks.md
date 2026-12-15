# Calendar rendering performance tasks

See the [spec](spec.md) and [plan](plan.md).

## Implementation — 2026-12-14

- [x] User request "fix the calendar lag first" (2026-12-14), after reviewing the source analysis.
- [x] `CalendarPage`: weekday labels and 42 day cells built once; per-cell diff; tap button recreated only when a cell's date changes (CP01, CP03, CP04).
- [x] `CalendarViewModel`: `Days` announced only when a day differs (CP02); `ShowLoading` for the first load only (CP05); XAML bound to it.
- [x] View-model tests for CP02, CP03 and CP05.
- [x] CalendarTests after the change: 26/26 passed, including the 3 new tests. Agent-observed 2026-12-14, Linux/WSL2, SDK 11.0.100, runtime 10.0.15.
- [x] Baseline before the change: App suite 337/337 passed (same environment).
- [x] Full App suite after the change (commit `3e30f1b`): 339/340 passed. The one failure was `CreateAndListTests.Repeated_save_during_pending_write_does_not_insert_twice`, a 10-second `WaitAsync` timeout under machine load averaging 7–9; that editor test is untouched by this change and passed in the baseline. Rerun alone, `CreateAndListTests` passed 19/19. An earlier full-suite attempt was cut off by a 20-minute timeout before any summary. Agent-observed 2026-12-14, Linux/WSL2, SDK 11.0.100.
- [x] Android Release build, as CI builds it (`-c Release -f net10.0-android -p:AndroidKeyStore=false`, build-tools 36.0.0, JDK 21), SDK 10.0.404 with `maui-android` 10.0.110: **0 warnings, 0 errors**. APK SHA-256 `d21b1cb9…dfefc2666`, signed with this machine's debug certificate `eb04ffc5…70acd6c9`. That matches neither the phone's installed signer (`3ae0b536…63a1c1`) nor the upload key (`4c04a240…90a90e`), so it cannot update the phone app in place. Agent-observed 2026-12-14.
- [ ] Phone: Release build on the user's phone; Calendar tab switch, date taps and month changes feel smooth; `dumpsys gfxinfo` janky frames before and after; light/dark, today outline, selection, counts, TalkBack descriptions and week-start change (CP01, CP04, CP06).
