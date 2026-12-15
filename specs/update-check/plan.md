# Update check plan

Scenarios: [UC01–UC10](spec.md#acceptance-scenarios), following the [decisions](spec.md#decisions) of 2026-12-15 (UQ1 A, UQ2 B, UQ3 A, UQ4 A). Contract: [SDD](../../docs/SDD.md#update-check-contract).

## Native (implemented in source 2026-12-15)

| Area | Change |
|---|---|
| Core `Updates/` | `ReleaseVersion` parses `X.Y.Z` with an optional `v` and compares by number. `LatestRelease` holds the repository constant and the endpoint, reads `tag_name`, `html_url`, `draft` and `prerelease` with `JsonDocument` (no reflection, so trimming is safe), and `TrustedPage` accepts only https pages on github.com under `/XjorLml/<repository>/releases/`. The repository was renamed to `Duewise` before this was built (the live reply showed it, agent-observed 2026-12-15). `UpdateCheckState` holds the switch, the last attempt and last success, the latest release and the dismissed version, and decides when a check is due and when the banner shows. |
| `Services/UpdateCheckService.cs` | Platform-independent, linked into App.Tests. GET to the latest-release endpoint with `Accept: application/vnd.github+json`, `X-GitHub-Api-Version: 2022-11-28` and `User-Agent: Duewise/X.Y.Z` (`Duewise/dev` for a Development build), with a 10-second timeout and a 1 MiB cap on the reply. Every failure becomes `Failed` without throwing. Only one check at a time: callers share the running task. Saves the state after each attempt; a storage failure keeps the state in memory. |
| `Services/MauiUpdateStateStorage.cs` | MAUI `Preferences` under `duewise.update.*`, apart from the F04 value. Unreadable values fall back to defaults; a stored page passes `TrustedPage` again before use. |
| `ViewModels/UpdateViewModel.cs` | One shared instance for Settings and Dues: version line, status line, availability, banner, the switch (applies at once), Check now and Not now. A Check now failure is reported in the status line; automatic failures are not. |
| Pages | Settings gets the "App updates" card after "Your data". Dues gets a banner after its title in the list header. Both open the page through `ReleasePageLauncher` (`Launcher.Default.OpenAsync`), which reports a failure to open in Settings' status line. |
| `App.xaml.cs`, `MauiProgram.cs` | The window's `Created` and `Resumed` handlers start `CheckAutomaticallyAsync` after the reminder work, without waiting. One `HttpClient` lives in the singleton service. |
| Manifest | Unchanged. `INTERNET` is now used; `ACCESS_NETWORK_STATE` stays unused. |

The banner is not announced when it appears, because it would be announced again on every return to Dues. Its title is a level-2 heading so screen-reader users can find it.

## Tests

- Core [UpdateCheckTests](../../tests/DueDateChecker.Core.Tests/UpdateCheckTests.cs) cover:
  - version parsing and refusals, including the Development default `1.0`, and numeric comparison;
  - reading a release, and ignoring drafts, prereleases, bad tags, bad JSON and foreign pages;
  - the trusted-page rules (scheme, host, port, user info, owner, path, `..`);
  - the 24-hour rule, including a clock moved back, and the banner rules.
- App [UpdateCheckTests](../../tests/DueDateChecker.App.Tests/UpdateCheckTests.cs) use a stub `HttpMessageHandler` to cover:
  - the request's address and headers;
  - newer, same and older versions;
  - 404, 403, 429 and 500 replies, an unreadable reply, a foreign page, a refused connection, a timeout and an oversized reply;
  - keeping a known release after a failure, the 24-hour limit against Check now, and one check at a time;
  - Not now and a later version, the switch, a Development build, and failing storage.

## Remaining

1. Android Release build, to compile the XAML and check trimming.
2. Emulator check of UC01–UC09 with network access.
3. Phone check (UC01–UC10): install an older release APK signed with the release key; see the banner; check that Get update opens the release page; install the newer APK; see Up to date. Also confirm that airplane mode shows nothing and the CRUD paths still work.

## Risks and limits

- Every release builds a patch, so the banner may show several times a week. A dismissal lasts only until the next version.
- An APK signed with a different key cannot replace the installed app, and uninstalling first deletes dues that were not exported. The app cannot detect this ahead of time.
- The owner and repository are constants in the app (`XjorLml/Duewise`). The local `origin` remote was moved from the old name `due-date-checker` to `https://github.com/XjorLml/Duewise.git` on 2026-12-15. Release pages of any of the owner's repositories are trusted, so a rename keeps working; an owner change or a fork needs new constants.
- GitHub's API or release page format may change. A failure only hides the notice; it never affects dues.
- Not done: sending a saved `ETag` as `If-None-Match`, which GitHub does not count against the rate limit when the reply is 304. It is unnecessary at one request a day.
