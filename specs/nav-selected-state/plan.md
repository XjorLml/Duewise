# Selected tab marker and navigation icons: plan

See the [spec](spec.md) and [tasks](tasks.md).

## Prototype approach (done 2026-12-14)

- `nav-tabs.js` holds a `NavTabs` object. `look()` returns the stored marker and icon set on the selected Focus phone outside the interaction lab, and `null` everywhere else. With `null`, the bar renders today's markup unchanged.
- `app.js` `nav(page, look)` asks `NavTabs` for each tab's icon and caption. `renderPhone()` calls `NavTabs.afterRender()` before `GlassNav.afterRender()`, so `#phone[data-nav-tab]` is set before the glass pill is placed.
- `nav-tabs.css` keys every rule on `[data-nav-tab]` and uses only palette tokens. The same rules style the live phone and the comparison samples. Glass interplay: the pill is hidden for filled and dot, and tinted for soft.
- The comparison samples call `nav()` with an explicit look in a `data-concept`/`data-mode` wrapper using the concept palette. They are `inert` and `aria-hidden`, and their `data-page` attributes are removed so they cannot navigate.
- `tests/nav-tabs-browser-flows.cjs` (NS01–NS08) runs in the full suite and alone with `--nav-tabs`. The harness pins `duewise.nav-tabs.v1` to lime with today's icons before the other flows, as it does for the glass style.

## Native approach (not started; needs NQ1–NQ3 decided and approval)

1. DESIGN: update the bottom bar anatomy (marker, icon list, caption) and the icon inventory. PRD: review the caption and the start tab (NQ3).
2. Draw `nav_home`, the receipt `nav_dues` and the `*_filled` variants on the 24-unit grid, then check them at 1×, 2× and 3×.
3. `DuewiseShellRenderer`: remove the lime pill (filled or dot), or switch its colour to the tint (soft). Apply checked-state icons and tint lists, and give the active caption a bold appearance.
4. Unit tests where the renderer has testable seams. Then phone checks in light and dark, at 100% and 130% font scale, and with TalkBack.
