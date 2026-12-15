# Calendar rendering performance

Status: **Implemented 2026-12-14 in source; Android Release frame timing and phone feel not yet measured.** The user reported lag in the Release build when opening Calendar ("in the release build i experience lag on the rendering specially when navigating to the calendar navigation"). After reviewing the source analysis in the [glass navigation proposal](../glass-nav-transitions/spec.md#related-report-calendar-lag-in-the-release-build), the user asked on 2026-12-14 to "fix the calendar lag first". Progress: [tasks](tasks.md); approach: [plan](plan.md).

## Governing rules

This is a performance fix within [F03 Calendar](../../docs/PRD.md#f03-calendar-rules). No product rule changes. [CA01–CA07](../f03-calendar/spec.md#acceptance-scenarios) still apply, in particular:

- CA03: refreshes keep the user's selected month and date.
- CA04: first loading, failure, no dues and an empty day stay distinct; a failed refresh keeps the last counts and agenda.
- CA06: every tab switch and resume reloads committed dues.

The per-date `CalendarDay-yyyy-MM-dd` automation ids used by [`tools/verification/f04_preferences.py`](../../tools/verification/f04_preferences.py) are preserved, including a date moving to a new position when the week start changes.

## Cause (source inspection, before)

- `CalendarPage.RenderMonth` cleared the month grid and created every view again whenever `Days` changed: 7 weekday labels plus, for each real day, a `Grid`, a `Border` with a rounded shape, a `VerticalStackLayout`, two `Label`s and a `Button`. That is about 150–200 views per month.
- `Days` was replaced and announced on page construction, on **every** Calendar appearance (the CA06 reload), on every date tap and on every month change. The first visit built the grid twice: once in the constructor, then again after the load.
- On every reload, the "Loading your calendar…" row appeared and disappeared in the list header, forcing two extra header layouts during the tab switch.

## Change

| ID | Behavior after the fix |
|---|---|
| CP01 | The page creates the 7 weekday labels and 42 day cells once. Later changes update only the cells whose day differs; hidden cells stand in for blank positions. |
| CP02 | A reload with unchanged dues, date and week start announces no `Days` change and changes no cell. |
| CP03 | Selecting a day changes exactly two days: the previous selection and the new one. |
| CP04 | Changing the month or the week start recreates only the tap button of each cell whose date changed, so its per-date automation id stays correct; drawing views are reused. |
| CP05 | The loading row shows only before the first successful load. Later reloads keep the current grid and agenda on screen without a loading row. Retry after an initial failure still shows it. |
| CP06 | Counts, selection, the today outline, spoken descriptions and tap targets match the previous behavior; CA01–CA07 are unchanged. |

## Verification

- Unit: CP02, CP03, CP05 and day-content rules in `CalendarTests` (view model).
- Build: Android Release with the existing trimming/AOT settings.
- Device (pending): Calendar tab switch, date taps and month changes on the phone's Release build. Compare `adb shell dumpsys gfxinfo com.lem.duedatechecker` janky-frame counts before and after, plus the user's own impression. CP01, CP04 and CP06 need this on-device check because the page code cannot run in the unit-test host.
