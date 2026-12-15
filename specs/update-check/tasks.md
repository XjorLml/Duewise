# Update check tasks

See the [spec](spec.md) and [plan](plan.md).

- [x] Review distribution, versioning, the network rules and the release API (2026-12-15). The repository is public, `releases/latest` skips drafts, release builds carry `X.Y.Z`, local builds carry `1.0`, and the app had no network code.
- [x] Proposed spec UC01–UC10, decisions UQ1–UQ4, plan, and proposed PRD section (2026-12-15).
- [x] User answered "go with the recommendations" (2026-12-15): UQ1 A, UQ2 B, UQ3 A, UQ4 A; implementation authorized.
- [x] Core version, release and state types with tests (plan step 1).
- [x] GitHub source, state storage, view model and trigger, with stubbed-HTTP tests.
- [x] Settings "App updates" card and Dues banner.
- [x] PRD, SDD, DESIGN, TEST-PLAN, FEATURES and [ADR 014](../../docs/adr/014-update-check.md) updated.
- [x] Live reply checked (agent-observed 2026-12-15, `gh api` on Linux/WSL2). The latest release is `v1.0.2`, not a draft or prerelease. Its `html_url` is `https://github.com/XjorLml/Duewise/releases/tag/v1.0.2`: the repository had been renamed from `due-date-checker`. With the old name every page would have been refused, so the app now asks under `XjorLml/Duewise` and trusts release pages of the owner's repositories. The Core test reads a reply with these fields.
- [x] <a id="evidence-2026-12-15"></a>Automated and build evidence (agent-observed 2026-12-15, Linux/WSL2). The tree was copied to a scratch snapshot first, because another session was editing onboarding files at the same time; the snapshot includes their uncommitted work.
  - Core tests: 265/265 passed, 45 of them in `UpdateCheckTests`.
  - App tests: 403/403 passed, 19 of them in `UpdateCheckTests`.
  - Android: `dotnet build … -c Release -f net10.0-android -p:AndroidKeyStore=false -p:AndroidSdkBuildToolsVersion=36.0.0` with SDK 10.0.404 succeeded with 0 warnings and 0 errors, so the XAML compiles.
  - Not run: the app on an emulator or phone, and a real request from the app.
- [ ] Emulator check of UC01–UC09 with network access.
- [ ] Phone check with a release-signed APK older than the latest release, including airplane mode ([procedure](../../docs/delivery/TEST-PLAN.md#update-check-verification-uc01uc10)).
