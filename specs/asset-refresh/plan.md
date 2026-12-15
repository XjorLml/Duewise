# Asset refresh plan

See the [spec](spec.md) and [tasks](tasks.md).

## Approach

The source of truth for the shapes is one geometry: a 1024-unit calendar-check glyph with a 22-unit outline, a 30-unit check and a radius-23 coral dot. It is placed into each asset by a group transform.

| File | Content | Used by |
|---|---|---|
| `Resources/Images/brand_mark.svg` | Ink tile (rx 96 on 456) with the glyph, in the same box as before | `RootHeader.xaml` (32 dp) and the Dues empty state (56 dp), light theme |
| `Resources/Images/brand_mark_dark.svg` (new) | Glyph only, transparent background | The same two places, dark theme, via `AppThemeBinding` |
| `Resources/AppIcon/appiconfg.svg` | Glyph only, the same scale as the old foreground | `MauiIcon` foreground. MAUI also uses it as the adaptive icon's `<monochrome>` layer, so themed icons need no extra file. |
| `Resources/AppIcon/appicon.svg` | Unchanged ink fill | `MauiIcon` background |
| `Resources/Splash/splash.svg` | A 236-unit ink tile (rx 50) with the glyph, on a 456 canvas | Light splash; `MauiSplashScreen Color` is now `#F8F9F5` |
| `Platforms/Android/Resources/drawable/splash_night.xml` (new) | An Android vector of the glyph only at scale 0.54 | Dark splash image |
| `Platforms/Android/Resources/drawable-night/maui_splash_image.xml` and `drawable-night-v31/maui_splash_image.xml` (new) | Night overrides of MAUI's generated splash image, mirroring its generated layout (centred 128 dp item before Android 12, 108 dp item from Android 12) | MAUI's `Maui.SplashTheme` |
| `Platforms/Android/Resources/values-night/colors.xml` | `maui_splash_color` #111710 | The night splash background |

### Splash sizing

Android 12+ crops the splash icon to a circle with a diameter of two-thirds of its canvas: radius 152 on the 456 canvas.

- **Old splash:** its glyph reached about 185 from the centre, so its corners could be clipped.
- **New splash:** both icons reach at most 146:
  - the tile: (118 − 50) × √2 + 50 ≈ 146;
  - the glyph: 271 × 0.54 ≈ 146.

These are geometry checks from Android's documented ratio. They have not been seen on a phone.

### Why the night splash is an Android vector, not an SVG

`MauiSplashScreen` accepts one image and one colour. A night variant has to be an Android resource with a night qualifier. The vector repeats the SVG geometry, with the rings written as paths and the circle as two arcs.

## Placing the remaining assets (proposed, 2026-12-14)

The user asked for a plan to add the rest of the redrawn assets to their places. **Outcome:** the user answered "go with A for both" (UX42 A and button option A), and both were implemented in source the same day (AR08–AR13, [tasks](tasks.md#placing-the-remaining-assets--proposed-2026-12-14)).

**One change from option A as proposed.** `GlyphButton` does not draw a `Border` with an `OverlayButton` over it. Instead, a native `Button` keeps the chosen style with no text of its own, and the glyph and label are drawn over it, input-transparent. The drawing binds its colour, font and margin to that button's `TextColor`, `FontFamily`, `FontSize` and `Padding`. This keeps every existing button style, the 3 dp focus ring and the pressed and disabled states, which an `OverlayButton` (empty Focused state) would have lost. The spoken name is set on the native button (`Description`, falling back to `Text`).

Carrying it out means choosing [UX42](../ux-improvements-4/spec.md) option A ("2 dp lines at every size and drawn check/status marks"). Option A is still undecided in round 4, and the choice belongs in that spec's decision log.

### Where each asset goes

The status marks do not become image files. `Pages/Glyph.cs` already draws in-page icons as theme-coloured vector paths. Adding SVGs to `Resources/Images` would package PNGs per density and lose theme tinting.

| Redrawn asset | Destination | Change |
|---|---|---|
| Check ✓ | `Glyph.cs` key `check` | Replace the path with the redrawn `M20 6L9 17L4 12` |
| Alert ! | `Glyph.cs` new key `alert` | `M12 5V14` plus a radius-0.5 circle at (12, 19). Drawn with the 2-unit stroke, it shows as a 3-unit dot, so no fill support is needed. |
| Filled dot ● | `Glyph.cs` new key `dot` | A radius-5 circle. Needs a small `Glyph` change: a set of filled kinds that sets `Fill` to the glyph colour. |
| Hollow ring ○ | `Glyph.cs` new key `ring` | A radius-5 circle, stroked |
| Chevron › | `Glyph.cs` key `next` | Already the same geometry; no change |
| 24-unit calendar-check | `Platforms/Android/Resources/drawable/notification_due.xml` | Rewrite as a white 2-unit stroked vector, keeping the resource name so `AndroidReminderPlatform` needs no change |
| Monochrome icon | Not placed | MAUI already uses `appiconfg.svg` as the adaptive icon's `<monochrome>` layer |

### Glyph change: constant stroke

UX42 A asks for 2 dp lines at every size. `Glyph` scales a 1.8-unit stroke with its size, so a 13 dp glyph gets about 1.0 dp lines. The fix is to set `StrokeThickness = 2 × 24 / Size` in `UpdateSize`.

This changes all 24 existing `Glyph` uses, not only the new marks. Check them at 16, 20 and 24 dp (DESIGN §6) before and after, with optical adjustment of at most 1 dp.

### Where the typed characters are replaced

| Place | Today | Change |
|---|---|---|
| `Pages/StatusLine.cs` (due rows) | A `Label` showing ✓ ! ● ○ | A `Glyph` sized to the 13 sp text: `check`, `alert`, `dot` or `ring`, in the same status colour through `SetAppThemeColor`. The word stays, so status never depends on the mark alone. |
| `Pages/StatusBadge.xaml` (Details) | A `Label` with `DataTrigger` text | A `Glyph` whose `Kind` and `Color` are set by the same triggers |
| `PhilippineCategoryPage.xaml:40` and `PhilippineCategoryPickerViewModel.Label` | "Name  ✓" | `Label` returns only the name. The row template adds a `check` glyph with `IsVisible="{Binding IsSelected}"`. `AccessibilityText` already says "selected". |
| `DashboardPage.xaml:93` "All dues  ›" and `DuesListPage.xaml:89` / `DuesListViewModel.EarlierPaidLabel` "…  ›" | A typed chevron in the button text | Text only, with a trailing `next` glyph. For Dues, a new `ShowEarlierPaidChevron` (`!ShowEarlierPaid`) sets the glyph's visibility. |
| "✓  Save" buttons: `DueEditPage.xaml:249` via `DueEditViewModel.SaveLabel`, `SettingsPage.xaml:102`, `ReminderSettingsPage.xaml:153` ("✓  Save schedule"), and `DueDetailPage.xaml:69` (`PaidActionText`) | A typed ✓ in native `Button` text | See the button decision below |

### Decision needed: buttons with a check

A native `Button` can show only text or an image file, not a `Glyph`.

| Option | Change | Cost |
|---|---|---|
| **A (recommended)** | A reusable `IconButton` content view: a styled `Border` holding a `Glyph` and a `Label`, with the existing `OverlayButton` over it, exposing `Text`, `Kind`, `Command`, `Clicked` and `IsEnabled` (dimmed when disabled). Each of the four places changes one element. | One new control; it keeps the prototype's "✓ Save" look; follows the UX37 overlay pattern |
| B | Remove the check from these buttons ("Save", "Save schedule", "Mark as paid") | Smallest change, but the prototype's buttons lose their mark |
| C | `Button.ImageSource` with a check image file | Adds per-density PNGs, and the tint may not follow the text colour |

### Order

1. **Notification icon.** Independent: only the vector drawable changes.
2. **Glyph.cs.** Add `alert`, `dot` and `ring`; redraw `check`; add filled-kind support and the constant 2 dp stroke.
3. **Status marks.** `StatusLine` and `StatusBadge`.
4. **Chevrons and the category check.** The ViewModel strings drop their characters.
5. **Buttons**, per the decision above.
6. **Tests and documents.**
   - Update the three tests that pin the typed characters:
     - `PrototypeAlignmentTests:109` (`SaveLabel`);
     - `PhilippineCategoryTests:28` (`Label` contains ✓);
     - `EarlierPaidTests:63` (`EarlierPaidLabel`).
   - Add tests for the new ViewModel flags.
   - Update the UX42 decision log, DESIGN §6 (constant stroke, new kinds) and §7 (status badge and button anatomy), FEATURES and STATUS.

### Verification for this phase

- **Automated:** app tests cover the ViewModel strings and flags only. Pages and `Glyph` are not compiled by the test project.
- **Build:** an Android Release build.
- **Phone, in both themes at 100% and 200% text:**
  - rows, badges, category picker, Dashboard link, Dues fold and the four buttons;
  - marks centred on the text line;
  - TalkBack reads "Save", not "check mark Save";
  - the notification icon in the status bar and the shade.
- **Layout risk:** the button with no text of its own takes its size from the drawing. Check wrapping of "Save schedule" and "Show N earlier paid dues" at 200% text in narrow columns.
- **Known risk:** `Glyph.Size` is in dp, so the marks do not grow with system text scaling the way the words do. If 200% text looks unbalanced, size the status glyphs from Android's font scale.

## Verification

| Level | What | Status |
|---|---|---|
| Agent, local | Every new or changed XML, SVG and XAML file parses. The SVGs render at 16–192 px in both themes. The night vector, converted back to SVG, matches the SVG source. Both splash icons sit inside the crop circle. | Done; see [tasks](tasks.md) |
| Agent, local | App test suite (no test covers these assets; it checks the project still builds for `net10.0`) | See [tasks](tasks.md) |
| Build | Android Release build. Inspect the APK for `maui_splash_image` in `drawable-night` and `drawable-night-v31`, `maui_splash_color` in `values-night`, `brand_mark_dark` PNGs, and the adaptive icon's monochrome layer. | Not done: no `maui-android` workload here. CI job 3 or a machine with the workload. |
| Phone | AR01–AR06: both themes, launcher on light and dark wallpapers, themed icons, a recorded cold launch in each theme, an Android 8–11 device or emulator | Not done |
| User | Acceptance of the look | Not done |
