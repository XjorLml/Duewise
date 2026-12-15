# Asset refresh: brand mark, launcher foreground and per-theme splash

Status: **Implemented in source 2026-12-14, including the drawn marks (AR08–AR13); not built for Android or checked on a phone.** Progress: [tasks](tasks.md). Approach and verification: [plan](plan.md).

## Origin

On 2026-12-14 the user asked for prompts for Gemini to propose and generate assets. The user then generated 15 concept images in Gemini's image generation and supplied them as JPGs (`duewise_brand_assets`, kept outside the repository). The agent redrew the chosen concept by hand as SVG. The concept images are direction only: nothing in the repository is traced from or embeds them.

The redraw keeps today's identity (DESIGN [§2](../../docs/DESIGN.md#2-brand-identity)): an ink rounded square, a white calendar-check glyph and one coral dot. It takes these shapes from the concept:

- binding rings drawn as stadium loops;
- a round coral dot instead of a rounded square;
- an even 22-unit outline on a 1024-unit grid.

The first redraw followed the concept's check, which was thinner and smaller than today's and nearly vanished at 16 px. The user asked to "make the check heavier first". The check is now a 30-unit stroke, about 25% wider than the concept's.

Findings addressed, from the [2026-12-14 reviews](../../docs/delivery/UX-AUDIT-LAWS-2026-12-14.md):

- **UX65:** one splash colour for both themes, which causes a flash on launch.
- **UX50, brand-tile part only:** the ink tile is 1.51:1 against the dark background. The rest of UX50 (lime roles) is not in scope.

## Decision log

| Date | Decision | Source | Rule changed |
|---|---|---|---|
| 2026-12-14 | Dark theme shows the glyph without its tile, both in the app and on the splash | When Gemini asked which dark option to use for the dark splash image, the agent recommended "1, glyph only" and the user generated that option. The user then asked to "put them in the repo". Using the same choice for the in-app mark is the agent's reading of that choice, not a separate statement by the user. | DESIGN §2 described the mark only as a tile. The [forbidden list](../../docs/DESIGN.md#2-brand-identity) (no outlining, no recolouring the ink) is kept. |
| 2026-12-14 | Heavier check (30 against the 22-unit outline) | User: "make the check heavier first" | None |
| 2026-12-14 | Splash per theme: light is the ink tile on `background` #F8F9F5; dark is the glyph on #111710 | Follows from the two rows above and from UX65 | DESIGN §2 (splash) |
| 2026-12-14 | UX42 option A: 2 dp lines at every size; the typed ✓ ! ● ○ › replaced by drawn glyphs | User: "go with A for both", answering the [plan](plan.md#placing-the-remaining-assets-proposed-2026-12-14)'s two questions. Also recorded in the [round 4 log](../ux-improvements-4/spec.md#decision-log) | DESIGN §6 (stroke), §7 status badges |
| 2026-12-14 | Button option A: a reusable control draws the check beside the label | Same message | DESIGN §7 buttons (anatomy: drawn icon) |
| 2026-12-15 | Mark redrawn as [distinctive-design](../distinctive-design/spec.md) DG4 A1: a smaller check and a larger coral dot (radius 54, against 23) where a date would be; outline and rings unchanged | User: "go with the recommended options" (round 6 lab) | DESIGN §2 |

The launcher icon is unchanged in both themes: still an ink background, as §2 requires. Only its glyph is redrawn.

## Acceptance scenarios

| ID | Scenario | Verification |
|---|---|---|
| AR01 | In light theme, the root header (32 dp) and the empty Dues card (56 dp) show the ink tile with the redrawn glyph. In dark theme they show the glyph without the tile. Changing the app's Light/Dark setting swaps the image without a restart. | Phone in both app themes |
| AR02 | The launcher shows the redrawn glyph on the ink background on light and dark wallpapers. With Android 13+ themed icons on, the glyph (dot included) appears as the monochrome silhouette. | Phone launcher screenshots |
| AR03 | Cold launch with the system in light mode: the splash background is #F8F9F5 with the ink tile, and the first page appears with no dark-green frame between them. | Recorded cold launch, light |
| AR04 | Cold launch with the system in dark mode: the splash background is #111710 with the glyph only, and no light frame appears before the first page. | Recorded cold launch, dark |
| AR05 | On Android 12+, the splash icon is not clipped by the system's circular crop. | Phone on Android 12+ |
| AR06 | On Android 8–11, the splash is a window background, and it shows the same per-theme result as AR03/AR04. | Emulator or phone on API 26–30 |
| AR07 | The brand mark stays legible at 16, 24, 32, 48 and 192 px in both themes. | Rendered review (agent), then the phone's 32 dp header |

## Drawn marks and notification icon (added 2026-12-14)

| ID | Scenario | Verification |
|---|---|---|
| AR08 | Due rows (`StatusLine`) and Details (`StatusBadge`) show drawn check, alert, filled dot and ring marks in the status colour, next to the word. No font fallback is visible. TalkBack reads only "Status: word". | Phone, both themes, 100% and 200% text |
| AR09 | The editor's Save, Settings Save, Reminders "Save schedule" and Details "Mark as paid/unpaid" show a drawn check before the label. TalkBack reads the label or description without "check mark". Focus ring, pressed and disabled states look as they did. "Go back" shows no check. | Phone; app tests cover the editor label and glyph |
| AR10 | "All dues" on Dashboard and the folded "Show N earlier paid dues" on Dues end with a drawn chevron. The expanded "Hide earlier paid dues" has none. | Phone; app tests cover the Dues label and glyph |
| AR11 | In the category picker, the selected row ends with a drawn check, and its name has no typed ✓. | Phone; app tests cover the label |
| AR12 | All in-page glyphs draw 2 dp lines at every size. | Phone at 16, 20 and 24 dp sizes (bar icons excluded: they are SVGs) |
| AR13 | Reminder notifications show the outline calendar-check in the status bar and the shade. | Phone with a test reminder |

## Out of scope (still open)

- **UX36 skeleton loaders:** not started.
- **Empty-state illustrations:** none added.

## Open questions

1. **App theme and splash theme can differ.** The splash follows the system's night mode, because Android picks `values-night` before the app runs. The app can override the theme in Settings (PF03). Someone who chose Light in the app while the phone is dark still sees a dark splash and then a light page. Fixing that would need a splash chosen in code, which is not in this change.
2. **Ring loops at small sizes.** Below about 32 px the loops fill in. Accept this, or draw a simpler small-size mark?
3. **Master export.** DESIGN §2's 1024 px PNG master-export rule predates the SVG sources the app uses. Should §2 name SVG as the master?
