# F06 Onboarding

Status: **authorized 2026-12-15; implemented in source with automated tests, Android build and phone checks pending.** The user asked: "create onboarding screen and provide a prompt for gemini of what should the looks like." That request authorizes the deferred F06 slice from the [roadmap](../future-pages/plan.md#priority-order-after-prototype-review). The [PRD section](../../docs/PRD.md#f06-onboarding-2026-12-15) holds the product rule, the [SDD contract](../../docs/SDD.md#f06-onboarding-contract) the technical one and [DESIGN](../../docs/DESIGN.md#onboarding-as-built-2026-12-15) the as-built layout. [Plan](plan.md), [tasks](tasks.md), [Gemini prompt](gemini-prompt.md).

**Later the same day, the user generated four screen mockups in Gemini from that prompt** (`duewise_onboarding_pages`, kept outside the repository). They asked to "add it in the portotype and in the app and will display if app is newly installed". Their 3D illustrations now replace the glyph heroes in the app and in the [live prototype](../../prototypes/design-exploration/index.html) (`#a/onboarding`) (OD9, OD10). The first-run rule (OB01, OB05, OB06) was already in place and is unchanged.

## Review of the current app

- **There is no first-run experience.** The app opens on Dues, which shows its first-run card ("Add a due") when nothing is saved.
- **DESIGN §8 describes four onboarding screens** ([Welcome](../../docs/DESIGN.md#onboarding-1--welcome) to [Stay in control](../../docs/DESIGN.md#onboarding-4--stay-in-control)) with 3D heroes. Their copy predates F05 and DG1. "Never miss a due date again" and "Get nudged at the right time" promise reminders, but reminders start off and Android may deliver them late ([PRD F05](../../docs/PRD.md#f05-reminder-rules)).
- **The roadmap's F06 row** requires local seen-state, consistent Skip/Next/Back/Get started, no automatic permission request, returning users keeping their data, and copy that promises only shipped capabilities. Illustrations are a separate asset task.
- **Existing installs have no flag.** Without care, every upgrading user would see the introduction once.

## Decisions

Claude made these choices while implementing; the user has not separately reviewed them. Each can change without touching the others.

| ID | Choice | Reason |
|---|---|---|
| OD1 | One page with four steps, not four pages. | One back stack and one seen flag; the steps share layout. |
| OD2 | "Home" in DESIGN §8 means the start tab, Dues. | The PRD keeps Dues as the start tab (Focus adoption). |
| OD3 | An upgrade is recognized by the dues database file already existing before launch. Such installs are marked seen and never shown the introduction. | The flag is new, so it can't tell an upgrade from a fresh install. Every launch that reaches Dues creates the file. |
| OD4 | Leaving before Skip or Get started shows the introduction again next launch, from step 1. | A user who never finished it has not seen the last steps. |
| OD5 | Flat in-page glyph heroes on the `hero` panel stand in for the 3D illustrations. **Superseded by OD9 the same day.** | DESIGN §6 permits 3D here, but the roadmap makes illustrations a separate asset task; the [Gemini prompt](gemini-prompt.md) starts that task. |
| OD6 | A visible Back button on steps 2–4, system Back and swipes. Swiping never finishes. Skip is on steps 1–3, and step 4 has only Get started. | DESIGN shows only Next. The mobile-review prototype had Previous, and the roadmap asks for consistent Back. Finishing stays an explicit tap. |
| OD7 | The copy was rewritten (scenario OB07). | It may describe only shipped behavior, and DG1 drops taglines. |
| OD8 | No "Show introduction again" entry in Settings. | It is not requested; it can be added later without changing the flag. |
| OD9 | **The heroes are cut from the user's Gemini mockups.** Each mockup's illustration and its surrounding fill are cut out. The colours are shifted by at most (0, +1, +8) so the fill lands on the `hero` token #EAF1D8. The result is centred on a 4:3 #EAF1D8 canvas, saved as 768×576 PNG (`Resources/Images/onboarding_step_1…4.png`, `BaseSize` 384×288). The panel keeps that light fill in dark theme too. The page also follows two mockup details: Back and Next are equal halves, and the header mark is the standard 32 dp. | The user supplied the mockups and asked for them in the app. Dark-theme art does not exist, and a dark panel around light art would show a seam. The source is about 1 px per dp, so the pictures look soft on high-density screens. Higher-resolution and dark versions can come from Prompt B of the [Gemini prompt](gemini-prompt.md). |
| OD10 | **In the prototype, the introduction opens from Screen → "Onboarding (new install)" or a `#a/onboarding` link**, not on a first visit. It uses the app's own image files. | Opening it on the first visit to the page would cover the phone at the start of every existing browser flow, since each run uses a fresh profile. The app's install rule is unchanged. |

## Acceptance scenarios

| ID | Outcome |
|---|---|
| OB01 | After a fresh install, the app opens on the introduction at "Step 1 of 4", not on Dues. |
| OB02 | **Next** advances one step. **Back** (button, system Back or swipe right) returns one step. Swipe left advances but never finishes. On step 1 there is no Back button, and system Back leaves the app as on any root page. |
| OB03 | **Skip** (steps 1–3) and **Get started** (step 4) open the app on Dues with the bottom bar. The introduction does not show again on later launches, resumes or theme changes. |
| OB04 | The introduction requests no permission and changes no setting. Reminders stay off until the user enables them in Settings → Reminders, as [F05](../../docs/PRD.md#f05-reminder-rules) requires. |
| OB05 | Closing or killing the app before Skip or Get started shows the introduction again from step 1 on the next launch. |
| OB06 | Installing over an existing Duewise install never shows it. Dues, preferences and reminders are unchanged, and the app opens on Dues as before. |
| OB07 | The copy describes only shipped behavior: dues saved on the phone without an account; Add with title, amount, date, category and repeat; reminders off until turned on in Settings, the day before and on the due date by default, possibly late; Today's "before your next payday" total, Calendar and Mark as paid. |
| OB08 | Each step has one level-1 heading, and focus moves to it when the step changes. The step dots are announced as "Step n of 4", and the current dot is wider as well as darker. Actions are at least 48 dp. Both themes pass the existing token contrast. At 200 % text the copy scrolls while the dots and buttons stay fixed. |
| OB09 | A storage failure never blocks the app. An unreadable flag skips the introduction. If writing "seen" fails, the user still enters the app, and the introduction shows again next launch. |

## Out of scope

Dark-theme and higher-resolution illustrations (OD9); replaying the introduction from Settings (OD8); asking for notification permission or enabling reminders from the introduction; sample dues; localization; any change to Dues, the Shell or the start tab.
