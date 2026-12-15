# Asset refresh task tracking

See the [spec](spec.md) and [plan](plan.md).

## Concepts and redraw — 2026-12-14

- [x] Prompts written for Gemini (a coding-agent prompt, and an image prompt per asset). They were kept outside the repository at the user's request ("give the prompt here").
- [x] The user supplied 15 concept JPGs (1024 × 1024). Agent-observed sample colours: ink came out #243C22 against #253C20, and the backgrounds carry slight noise. The concepts are used as direction only.
- [x] SVG redraw of the concept, then a heavier check at the user's request. Reviewed by the agent as renders at 16, 24, 32, 48, 56 and 192 px in both themes, next to today's mark and the concept. Agent-observed 2026-12-14, Linux/WSL2, Playwright `chrome-headless-shell` build 1255. The review images were kept outside the repository.

## Native implementation — 2026-12-14

- [x] `brand_mark.svg` redrawn. `brand_mark_dark.svg` added and chosen with `AppThemeBinding` in `RootHeader.xaml` and `DuesListPage.xaml`.
- [x] `appiconfg.svg` redrawn. `appicon.svg` and the `MauiIcon` colour are unchanged.
- [x] Splash: `splash.svg` is the tile version, and `MauiSplashScreen Color` is `#F8F9F5`. Night overrides added: `values-night` `maui_splash_color`, `drawable/splash_night.xml`, and `drawable-night(-v31)/maui_splash_image.xml`.
- [x] Local checks, agent-observed 2026-12-14, Linux/WSL2:
  - All 11 new or changed SVG, XML, XAML and project files parse as XML.
  - `splash_night.xml`, converted back to SVG and rendered, matches the SVG source.
  - Both splash icons sit inside the Android 12 crop circle in a rendered overlay.

  Asset SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
  | `brand_mark.svg` | `1fe795350713` |
  | `brand_mark_dark.svg` and `appiconfg.svg` (identical) | `952ebf098985` |
  | `splash.svg` | `b662905d4bdd` |
  | `splash_night.xml` | `b92746685f49` |
- [x] Documents: [DESIGN §2 and §6](../../docs/DESIGN.md#2-brand-identity), the exploration register and the implementation notes; [FEATURES](../../docs/FEATURES.md); [STATUS](../../docs/delivery/STATUS.md).
- [x] App test suite: `dotnet test tests/DueDateChecker.App.Tests/DueDateChecker.App.Tests.csproj` → 366 passed, 0 failed (.NET SDK 11.0.100, `net10.0`). Agent-observed 2026-12-14, Linux/WSL2. The test project builds only Core and the tests, not the app's XAML or Android resources, so this run does not exercise any changed file. It shows only that nothing else broke.
- [ ] Android Release build, which compiles the XAML and runs MAUI's resizetizer. Inspect the APK as described in the [plan](plan.md#verification). This needs CI job 3 or a machine with the `maui-android` workload.
- [ ] Phone: AR01–AR06 ([spec](spec.md#acceptance-scenarios)).
- [ ] User acceptance of the look, and answers to the [open questions](spec.md#open-questions).

## Placing the remaining assets — proposed 2026-12-14

[Plan](plan.md#placing-the-remaining-assets-proposed-2026-12-14). Decided 2026-12-14: the user wrote "go with A for both" (UX42 A and button option A).

- [x] Notification icon: `notification_due.xml` redrawn from the 24-unit calendar-check (white 2-unit strokes, no dot; same resource name).
- [x] `Glyph.cs`: `alert`, `dot` and `ring` added; `check` redrawn; `dot` filled; the stroke is `2 × 24 / Size` path units, so it is 2 dp at every size.
- [x] Status marks drawn in `StatusLine` and `StatusBadge` (the badge's mark is now named `Mark`).
- [x] Chevrons (Dashboard "All dues", the Dues earlier-paid fold) and the category check drawn. `EarlierPaidLabel` and `PhilippineCategoryOption.Label` drop their characters; `EarlierPaidGlyph` added.
- [x] `GlyphButton` control (`Pages/GlyphButton.cs`), used by the editor Save (`SaveLabel` "Save" plus `SaveGlyph`), Settings Save, Reminders "Save schedule", Details "Mark as paid/unpaid", Dashboard "All dues" and the Dues fold. The fold's look moved to a `FoldButton` style.
- [x] No typed ✓ ● ○ › or status "!" remains in XAML or C#, outside comments (agent search, 2026-12-14).
- [x] Compile and behaviour check of `Glyph.cs`, `GlyphButton.cs` and `StatusLine.cs`. Agent-observed 2026-12-15, Linux/WSL2, .NET SDK 11.0.100. A scratch `net10.0` console project outside the repository compiled the three files against Microsoft.Maui.Controls 10.0.110 with 0 errors. One nullable warning, on `Path.Fill = null`, was fixed. The project then ran 18 checks under an inline dispatcher, and all passed:
  - no visible native text;
  - the drawn label;
  - the spoken name, falling back to the text;
  - leading, trailing and absent glyph;
  - the default size of 20;
  - the padding override;
  - the colour taken from the button;
  - the disabled dimming;
  - input transparency;
  - `Clicked` forwarded with the control as sender;
  - a 2 dp line at 12 and 24 dp;
  - `dot` filled and `ring` not.

  Limits: this is not the app build. The XAML (including the `StatusBadge` triggers and the page markup) was not compiled, because `UseMaui` needs workloads not installed here. No rendering, layout or platform behaviour was checked.
- [x] Tests: `PrototypeAlignmentTests`, `EarlierPaidTests` and `PhilippineCategoryTests` now assert the plain labels and the glyph names, including "Go back" with no check and the expanded fold with no chevron. `dotnet test tests/DueDateChecker.App.Tests/DueDateChecker.App.Tests.csproj` → 366 passed, 0 failed. Agent-observed 2026-12-15, Linux/WSL2, .NET SDK 11.0.100, `net10.0`. An earlier run on 2026-12-14 was killed with no output after 15 minutes, while a scratch build of the same Core project ran beside it. Run test builds one at a time.
- [x] Documents: UX42 in the [round 4 log](../ux-improvements-4/spec.md#decision-log); DESIGN §6 and §7 (buttons, status badges); FEATURES; STATUS.
- [ ] Android Release build, which compiles `GlyphButton` and the changed XAML. This needs CI job 3 or a machine with the `maui-android` workload.
- [ ] Phone: AR08–AR13 in both themes at 100% and 200% text, TalkBack, and a test reminder for the notification icon.

## Deferred

- [ ] UX36: skeleton loaders.
