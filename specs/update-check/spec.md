# Update check from GitHub Releases

Status: **decided and authorized 2026-12-15; implemented in source, Android build and phone checks pending.** The user asked "is it possible to add an update app notification even if its only deployed in github releases?", then "yes, write the spec first". After reading the proposal they answered "go with the recommendations", choosing the recommended option for UQ1–UQ4 and authorizing implementation. The [PRD section](../../docs/PRD.md#update-check-2026-12-15) holds the product rule, the [SDD contract](../../docs/SDD.md#update-check-contract) the technical one, and [ADR 014](../../docs/adr/014-update-check.md) the decision. [Plan](plan.md), [tasks](tasks.md).

## Review of the current app

- **The app is distributed only through GitHub Releases.** Since [GR08–GR13](../github-release/spec.md#automatic-release-2026-11-18) every merge to `main` that changes the app publishes a release with tag `vX.Y.Z`, title "Duewise X.Y.Z" and assets `Duewise-vX.Y.Z.apk` and `Duewise-vX.Y.Z.apk.sha256`, marked latest. 1.0.1 and 1.0.2 were both published on 2026-12-11, so new versions can arrive several times a day.
- **The latest version can be read without an account.** The repository is public. `GET https://api.github.com/repos/XjorLml/Duewise/releases/latest` returns the newest published release and never a draft or prerelease. That excludes the leftover `v1.0.0` draft. Requests without a token are limited to 60 an hour for each IP address.
- **The installed version is comparable.** [release.yml](../../.github/workflows/release.yml) builds with `ApplicationDisplayVersion` set to the release version, so a release build reports `X.Y.Z`. Local and Debug builds keep the project default `1.0` with build code 1.
- **The app makes no network calls today.** The manifest still has the template `INTERNET` and `ACCESS_NETWORK_STATE` permissions, but no code uses them. The PRD promises offline use and the SDD rules out network calls in v1, so this feature is a scope change.
- **Nothing in the app shows its own version.** Settings has Appearance, Start of week, Paydays, Reminders and Your data. The UX06 snackbar lasts 3 seconds, too short for a notice that should wait for the user.
- **A sideloaded app cannot update itself silently.** Android's installer must ask the user to confirm. It also refuses an APK signed with a different key from the installed app: the phone must uninstall first, which deletes any dues that were not exported. The PRD recorded such a phone on 2026-11-06.

## Decisions

**Decided by the user 2026-12-15** ("go with the recommendations"): UQ1 A, UQ2 B, UQ3 A, UQ4 A. The scenarios below follow these choices. Claude wrote the option texts and the reasons in the last column; the user accepted the recommendations without adding reasons of their own. Claude also proposed, and the user did not separately review, the detail of the scenarios: the 24-hour limit counting failed checks, the 10-second timeout, the wording, the switch applying at once rather than on Save, Development builds, and keeping a dismissed version's offer on Settings.

| ID | Question | Options | Recommended |
|---|---|---|---|
| UQ1 | Is the automatic check on after installing or upgrading? | **A** On, with a switch in Settings to turn it off. **B** Off until the user turns it on. **C** No automatic check, only a "Check for updates" button. | **A.** Each check tells GitHub the phone's IP address and nothing else. B and C keep today's offline promise more strictly, but few people turn on a check they never hear about. |
| UQ2 | Where does a new version appear? | **A** Only in Settings. **B** In Settings, and in a banner at the top of Dues until it is dismissed. **C** B, plus one Android notification per version on a new "App updates" channel. | **B.** Dues is the page that opens first. C adds a third notification channel and sends notifications that aren't about dues. |
| UQ3 | How is the update installed? | **A** Open the release page in the browser; the user downloads the APK and Android installs it. **B** Download the APK in the app, check its SHA-256 and start Android's installer. | **A.** B needs the `REQUEST_INSTALL_PACKAGES` permission, a FileProvider, download storage and a checksum step, for one tap saved. |
| UQ4 | How often does it check? | **A** At most once a day, when the app opens or returns to the foreground. **B** Every time the app opens. | **A.** It stays well inside the rate limit and costs almost no data. |

## Acceptance scenarios

| ID | Outcome |
|---|---|
| UC01 | When the latest published release is newer than the installed version, Settings shows "Duewise 1.0.3 is available." under "You have Duewise 1.0.2.", with **Get update**. Dues shows a banner with the same message, **Get update** and **Not now**. |
| UC02 | **Get update** opens the release's GitHub page in the browser. The app opens only release pages of the owner's repositories, `https://github.com/XjorLml/<repository>/releases/…`, and ignores any other address in the response. |
| UC03 | When the installed version is the latest or newer, no banner appears. Settings shows "Up to date. Last checked 15 Dec 2026, 09:00 Manila.", the time of the last successful check. |
| UC04 | **Not now** hides the banner for that version only. A later version shows it again. Settings keeps showing the available version until it is installed. |
| UC05 | A failed check (no connection, airplane mode, timeout, a server or rate-limit error, a missing release, or a reply that can't be read) shows nothing and changes nothing. Dues storage, reminders and every other feature behave as before, and the CRUD checks for [R07](../../docs/PRD.md#approved-requirements) still pass offline. Only **Check now** in Settings reports "Couldn't check for updates. Try again later." |
| UC06 | The automatic check runs in the background when the app opens or returns to the foreground. It runs at most once every 24 hours, after a successful or a failed check. It never delays app start, storage or reminders, and only one check runs at a time. |
| UC07 | Settings has a **Check for updates automatically** switch, on by default. Turned off, the app makes no network request unless the user taps **Check now**. Turning it off hides the Dues banner. |
| UC08 | A tag that is not `vX.Y.Z` is ignored. Drafts and prereleases are never offered. Versions compare by number, so 1.0.10 is newer than 1.0.9. |
| UC09 | A local or Debug build, whose version is not three numbers, skips the automatic check and shows its version in Settings as "Development build". **Check now** still works. |
| UC10 | A request carries no dues, settings or device identifiers. It sends only the standard HTTP headers and a `Duewise/X.Y.Z` user agent. The app saves only the latest version found, its page address, the time of the last check and the dismissed version. The app's logs contain no response text. |

## Out of scope

Downloading or installing the APK inside the app (UQ3 B, not chosen); an Android notification for a new version (UQ2 C, not chosen); silent or forced updates; Play Store distribution; release notes shown in the app (the release page has them); a GitHub token or account; checks from background jobs while the app is closed; prerelease or beta channels; telling users of builds signed with another key how to keep their dues, beyond the existing export.
