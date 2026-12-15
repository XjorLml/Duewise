# F06 Onboarding tasks

See the [spec](spec.md) and [plan](plan.md).

- [x] Review DESIGN §8 Onboarding 1–4, the roadmap F06 row, PRD F05 and the startup code (2026-12-15).
- [x] Spec OB01–OB09, decisions OD1–OD8 and plan (2026-12-15).
- [x] `OnboardingState`, MAUI storage, view model, page, `PageLayout` header and startup wiring (2026-12-15).
- [x] `OnboardingTests`, 14 tests. Agent-observed 2026-12-15 on Linux/WSL2 with .NET SDK 11.0.100: `dotnet test --filter OnboardingTests` passed 14/14. Written after the implementation, so there was no failing-first run.
- [x] Scratch compile of the page, its code-behind, `Glyph`, `PageLayout`, the view model and state against Microsoft.Maui.Controls 10.0.110 on `net10.0` with the SourceGen XAML inflator. 0 warnings and 0 errors, and the generated page uses typed bindings. Agent-observed 2026-12-15. This is not an Android build.
- [x] PRD, SDD, DESIGN, FEATURES, STATUS and TEST-PLAN updated (2026-12-15).
- [x] [Gemini prompt](gemini-prompt.md) for the hero illustrations and a mockup board (2026-12-15).
- [x] Full App test suite run: 426/426, agent-observed 2026-12-15 on Linux/WSL2 (.NET SDK 11.0.100), on the tree with the [glass navigation](../glass-nav-transitions/tasks.md#native-follow-ups) changes on top of commit 70864e2.
- [x] Android Release build: 0 warnings and 0 errors, agent-observed 2026-12-15 with .NET SDK 10.0.404 (android 36.1.135, maui-android 10.0.110 workloads) on the same tree, signed with the local debug key because the release signing file is not on this computer. It compiled the onboarding page and resized the `onboarding_step_*` images at their `BaseSize`.
- [ ] Emulator check of OB01–OB09 ([TEST-PLAN](../../docs/delivery/TEST-PLAN.md#f06-onboarding-verification-ob01ob09)).
- [ ] Phone check, including installing over an existing install (OB06).
- [x] Illustrations (OD9, 2026-12-15): the user generated four mockups in Gemini and asked for them in the app and prototype.
  - **Assets:** heroes cut and colour-matched to `hero` with a headless-Chromium canvas script (kept outside the repository). The four images were inspected by eye: no seams, and the art is unchanged.
  - **App:** the page uses `HeroImage`, equal-width Back/Next and the 32 dp header mark.
  - **Tests:** `OnboardingTests` passed 15/15, including that every step's image ships. The scratch SourceGen compile again gave 0 warnings and 0 errors. Agent-observed, Linux/WSL2, .NET SDK 11.0.100.
- [x] Prototype (OD10, 2026-12-15): [onboarding.js](../../prototypes/design-exploration/onboarding.js) and [onboarding.css](../../prototypes/design-exploration/onboarding.css) show the introduction over the live phone, from the Screen menu or `#a/onboarding`.
  - **Browser check:** `browser-check.cjs --onboarding`, with `chrome-headless-shell` 1255 via `EDGE_PATH`, printed PASS. It covered the four steps in light and dark at 390 and 320 px: pictures loaded, heading focus, dots, Skip, Back, Get started and the link.
  - **Screenshots:** reviewed by eye, step 2 light and step 4 dark.
  - **First two runs:** they stopped with "Browser debugging startup timed out" before any page loaded. An existing flow (`--brand`) then passed, and the onboarding flow ran after that. The cause is unknown.
  - **Fix along the way:** one assertion of mine was wrong (`equal` on arrays) and was corrected; the values it checked were right.
  - Agent-observed 2026-12-15. The full browser suite was not run.
- [ ] Dark-theme and higher-resolution hero art (Prompt B of the Gemini prompt).
