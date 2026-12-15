# Selected tab marker and navigation icons: plan

See the [spec](spec.md) and [tasks](tasks.md).

## Prototype approach (done 2026-12-14)

- `nav-tabs.js` holds a `NavTabs` object. `look()` returns the stored marker and icon set on the selected Focus phone outside the interaction lab, and `null` everywhere else. With `null`, the bar renders today's markup unchanged.
- `app.js` `nav(page, look)` asks `NavTabs` for each tab's icon and caption. `renderPhone()` calls `NavTabs.afterRender()` before `GlassNav.afterRender()`, so `#phone[data-nav-tab]` is set before the glass pill is placed.
- `nav-tabs.css` keys every rule on `[data-nav-tab]` and uses only palette tokens. The same rules style the live phone and the comparison samples. Glass interplay: the pill is hidden for filled and dot, and tinted for soft.
- The comparison samples call `nav()` with an explicit look in a `data-concept`/`data-mode` wrapper using the concept palette. They are `inert` and `aria-hidden`, and their `data-page` attributes are removed so they cannot navigate.
- `tests/nav-tabs-browser-flows.cjs` (NS01–NS08) runs in the full suite and alone with `--nav-tabs`. The harness pins `duewise.nav-tabs.v1` to lime with today's icons before the other flows, as it does for the glass style.

## Native approach (2026-12-15)

Decided in the [spec](spec.md#decisions-2026-12-15); scenarios NS09–NS14.

1. **Docs.** PRD records the Home caption with Dues still the start tab. DESIGN updates the bar anatomy, colours and icon inventory.
2. **Icons.** `Resources/Images`: `nav_home` (house), `nav_dues` (receipt with a torn edge) and `nav_*_filled` twins for Home, Calendar, Dues and Settings, ported from `nav-tabs.js` onto the 24-unit grid. Filled glyphs are drawn one unit outside the outline's centre line so they match its size. Their details are **real holes** (even-odd paths): MAUI rasterises SVGs to PNGs and the bar tints every opaque pixel, so details painted in the surface colour would vanish. `nav_dashboard.svg` was removed.
3. **Caption.** `AppShell.xaml`: the first Tab reads Home with `nav_home.png`; routes `dashboard`/`dashboard-home` and `DashboardPage` keep their names.
4. **Renderer.** `DuewiseShellRenderer` turns off Material's active indicator. It tints icons Primary when checked and TextSecondary otherwise, and the captions keep Primary Bold when checked. After every layout, `CaptionFitter.ApplyIcons` replaces any icon that is not yet a `StateListDrawable` pair (checked: the filled twin, found by name from the Tab's icon file), because Shell loads icons asynchronously. `SettleCheckedIcon` scales the newly checked icon from 0.86 on the iOS curve in 420 ms, unless animations are off.
5. **Verify.** Android builds here; NS09–NS14 on the phone in light and dark, 100% and 130% text, and TalkBack.
