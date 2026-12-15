# ADR 014: Update check against GitHub Releases

Status: accepted. Decision date: 2026-12-15. Amends the v1 rule that the app makes no network calls ([SDD §8](../SDD.md#8-failure-handling-privacy-and-practical-limits)).

## Context and provenance

Since [ADR 013](013-automatic-release.md) every app-changing merge to `main` publishes a signed APK as a GitHub release, and that is the only distribution channel. A sideloaded app has no store to tell the user about a new version. On 2026-12-15 the user asked whether the app could announce updates while deployed only on GitHub Releases. Claude wrote a proposal with four choices (UQ1–UQ4), each with a recommendation and a reason, and the user answered "go with the recommendations". The reasons below are Claude's. The user accepted them without adding reasons of their own.

## Decision

1. **Source:** GitHub's public "latest release" API for this repository, without a token. It never returns drafts or prereleases.
2. **When (UQ1 A, UQ4 A):** automatically at most once a day, when the app opens or returns to the foreground, with a Settings switch that is on by default. Check now is always available.
3. **Where (UQ2 B):** Settings' "App updates" card, plus a banner on Dues that can be dismissed for each version. No Android notification.
4. **Install (UQ3 A):** Get update opens the release page in the browser; Android's installer does the rest. The app has no install permission and downloads no APK.
5. **Isolation:** the check is separate from SQLite, reminders and preferences. A failure shows nothing (except after Check now) and changes nothing.

## Rationale

- Releases already carry `vX.Y.Z` tags and release builds report `X.Y.Z`, so comparing them needs no new release metadata.
- Each check reveals only the phone's IP address to GitHub. That was judged acceptable with the switch on by default, because an opt-in check that users never hear about rarely runs.
- Dues is the page that opens first, so a banner there is seen. A notification would add a third channel for something that isn't a due.
- Opening the release page avoids `REQUEST_INSTALL_PACKAGES`, a FileProvider, download storage and in-app checksum checks, at the cost of one extra tap.
- Once a day stays far below the 60-requests-an-hour limit for requests without a token.

## Alternatives considered

- **Off by default, or Check now only (UQ1 B/C):** stricter about the offline promise, but few people would benefit.
- **Settings only, or banner plus notification (UQ2 A/C):** the first is easy to miss; the second is noisier and adds a channel.
- **In-app download and install (UQ3 B):** one tap fewer, but a new permission and a much larger attack surface.
- **A self-hosted version file or a third-party update service:** adds infrastructure the project doesn't have.

## Consequences

- PRD "works locally without an internet connection" gains one optional network use; R07 and every due operation remain offline.
- The repository and its release tag format become a contract with installed apps. The repository had already been renamed from `due-date-checker` to `Duewise` when this was built; the live reply showed it (agent-observed 2026-12-15). So the app asks under the current name and trusts release pages of any of the owner's repositories. GitHub redirects a renamed repository's API address, so a later rename should keep working. Changing the owner or the tag format, or making the repository private, silently stops the check; it fails closed.
- Releases are frequent (a patch per app-changing merge), so users may see the banner often.
- An APK signed with a different key still cannot update the installed app; the check does not detect this.

Links: [spec UC01–UC10](../../specs/update-check/spec.md#acceptance-scenarios), [PRD](../PRD.md#update-check-2026-12-15), [SDD contract](../SDD.md#update-check-contract), [DESIGN](../DESIGN.md#app-updates-2026-12-15).
