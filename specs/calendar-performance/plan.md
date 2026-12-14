# Calendar rendering performance: plan

The [spec](spec.md) owns the scenarios CP01–CP06.

1. **View model** (`CalendarViewModel`). Build the 42 `CalendarDay` values as before, but replace `Days` and raise its change only when the sequence differs (`CalendarDay` is a record, so equal days compare equal). Add `ShowLoading` (`IsBusy && !HasLoaded`) for the loading row.
2. **Page** (`CalendarPage`). In the constructor, create the 7 weekday labels and 42 cells (frame, number, count) once and keep them in arrays. On a `Days` or `Weekdays` change, compare each cell's shown day with the new one and update only the differences. Recreate a cell's overlay `Button` only when its date changes, because an `AutomationId` can be set only once and the verification scripts locate days by date. Theme colours always use app-theme values, so changing a cell between selected and unselected never mixes a local value with a theme binding.
3. **XAML**. Bind the loading row to `ShowLoading`.
4. **Tests**. Add view-model tests for an unchanged reload, a selection changing two days, and the loading flag across first load, reload and failed first load. Run the App test suite.
5. **Build**. Android Release with the repository's settings, pinned to the installed .NET 10 SDK and its `maui-android` workload.
6. **Docs**. F03 links, STATUS and evidence. Phone measurement remains a separate step for the user's device.
