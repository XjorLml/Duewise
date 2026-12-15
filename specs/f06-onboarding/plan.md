# F06 Onboarding plan

See the [spec](spec.md) and [tasks](tasks.md).

## Modules

| Module | Change |
|---|---|
| [`Services/OnboardingState.cs`](../../src/DueDateChecker.App/Services/OnboardingState.cs) | `IOnboardingStorage` and `OnboardingState`: `ShouldShow()` decides once per window from the stored flag and whether the install already existed; `MarkSeen()`. No MAUI dependency, so the App tests link it. |
| [`Services/MauiOnboardingStorage.cs`](../../src/DueDateChecker.App/Services/MauiOnboardingStorage.cs) | MAUI Preferences key `duewise.onboarding`, values `pending` or `seen`, apart from the F04 value. |
| [`ViewModels/OnboardingViewModel.cs`](../../src/DueDateChecker.App/ViewModels/OnboardingViewModel.cs) | The four steps (title, body, hero image), index, Next/Back/Skip commands, dots, step text, the Next button's column, and a `Finished` event raised once. |
| `Resources/Images/onboarding_step_1…4.png` and the csproj | Hero pictures from the user's Gemini mockups (OD9), with `BaseSize="384,288"` so the density variants scale from 384×288 dp. |
| Prototype [`onboarding.js`](../../prototypes/design-exploration/onboarding.js) and [`onboarding.css`](../../prototypes/design-exploration/onboarding.css) | The same introduction over the live phone, opened from the Screen menu or `#a/onboarding` (OD10). It loads the app's image files and is covered by [`onboarding-browser-flows.cjs`](../../prototypes/design-exploration/tests/onboarding-browser-flows.cjs). |
| [`Pages/OnboardingPage.xaml`](../../src/DueDateChecker.App/Pages/OnboardingPage.xaml) and code-behind | Fixed brand and Skip bar, scrolling hero and copy, fixed dots with Back and Next. System Back and swipes call the view model. Focus moves to the heading when the step changes. |
| [`Pages/PageLayout.cs`](../../src/DueDateChecker.App/Pages/PageLayout.cs) | Optional `header` row sharing the responsive side margins. Existing callers are unchanged. |
| [`MauiProgram.cs`](../../src/DueDateChecker.App/MauiProgram.cs) | Reads `File.Exists(dues.db)` before anything opens SQLite; registers the storage, the state (singleton) and the page and view model (transient). |
| [`App.xaml.cs`](../../src/DueDateChecker.App/App.xaml.cs) | When `ShouldShow()`, the window opens on the introduction, and `Finished` sets `window.Page` to the Shell. Reminder reconciliation and the update check still run on Created and Resumed; tap routing and page refresh wait until the Shell is the window's page. |

## Dependencies

F02 (Today), F03 (Calendar), F05 (reminders off by default, Settings → Reminders), UX03/TM (repeats), the F07 categories and UX33 paydays are shipped, so the copy may name them. No schema, Core or Shell change.

## Startup order

1. `MauiProgram` records whether `dues.db` exists.
2. `App` loads preferences and theme as before.
3. `CreateWindow` resolves the Shell (unchanged), then asks `OnboardingState.ShouldShow()`. That call writes `pending` on a fresh install, or `seen` on an upgrade.
4. `Created` reconciles reminders, which may create `dues.db`. Because the flag is already `pending`, a relaunch before finishing still shows the introduction (OB05).
5. Skip or Get started writes `seen` and swaps in the Shell. Dues then loads as on any launch.

A reminder tap cannot be pending while the introduction shows: reminders need Settings, which is reachable only after finishing it.

## Tests

[`OnboardingTests`](../../tests/DueDateChecker.App.Tests/OnboardingTests.cs) cover:
- **Flag decisions:** fresh, pending, upgrade, seen, unreadable, failed write and unrecognized value.
- **Steps:** step 1 state, Next and Back with change notifications, the last step, and Get started and Skip finishing once and marking seen.
- **Failures and copy:** a failed seen write still finishes, and the reminder copy keeps the F05 rule.

The page itself needs the Android build and a device: swipes, system Back, focus, the window swap, themes and text scaling.

## Verification

See [TEST-PLAN F06](../../docs/delivery/TEST-PLAN.md#f06-onboarding-verification-ob01ob09).
