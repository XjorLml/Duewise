# Selected tab marker and navigation icons (HTML proposal)

Status: **Decided 2026-12-15 and implemented natively; phone checks pending.** The user chose the prototype default for NQ1–NQ4 ([decisions](#decisions-2026-12-15)); the [native adoption](#native-adoption-2026-12-15) section owns the app scenarios NS09–NS14. History: the HTML proposal was added 2026-12-14 for review. On 2026-12-14 the user asked whether more specific navigation icons would let them remove the labels, "becuase the highlight on selected nav bothers me". The recommendation was to keep the labels and change the highlight instead. The user replied: "yes add to prototype first and change the dashboard to home?". This proposal is a non-normative review artifact in the [design exploration](../../prototypes/design-exploration/index.html#a/dashboard) (`nav-tabs.js`, `nav-tabs.css`, small hooks in `index.html` and `app.js`). Progress: [tasks](tasks.md); approach: [plan](plan.md).

## What stays and what changes

The destinations, order, captions, centred Add action, Back targets and the hidden bar on pushed pages remain those of the [Focus adoption](../focus-adoption/spec.md) and [DESIGN's bottom bar](../../docs/DESIGN.md#bottom-bar-with-add-action). No requirement changes in the prototype. Two things change for review:

1. **How the current tab is marked.** Today the selected icon sits on a lime pill (36 × 32 dp, radius 11 on the phone). In the glass proposal a lime pill slides between tabs ([glass spec](../glass-nav-transitions/spec.md)).
2. **Icons and the first caption.** The proposal set uses a house for the first tab, captioned **Home**. Dues gets a receipt with a torn edge, and Settings gets the cleaner gear already used by the native `nav_settings.svg`. Calendar is unchanged.

Labels stay on every option. Icons alone would make the four destinations harder to tell apart, especially Dues versus Calendar. Labels also give TalkBack and new users the destination names.

## Options in the prototype

On the selected Focus phone (`#a/…`, outside the interaction lab), a **Selected tab · proposal** panel under the phone has two controls. The choice persists under `duewise.nav-tabs.v1`. The panel also shows every marker in light and dark side by side, drawn at 72% of a 330 dp bar.

| Marker | What the current tab shows | Prototype |
|---|---|---|
| **Lime tile** (today) | Today's lime tile behind an outline icon; with glass, the lime sliding pill | Baseline. With today's icons, the markup is identical to the shipped bar |
| **Filled icon** (recommended) | No pill. The icon becomes a solid glyph and turns Primary. The label is Primary and bold. Other tabs stay outline in Secondary grey. Lime remains only on the Add disc | Default preview. With glass, the pill is hidden and the arriving icon settles with a small scale (none under reduced motion) |
| **Soft pill** | A filled icon on a quiet 53 × 29 pill tinted 14% Primary over the surface; with glass, the sliding pill takes that tint | Option |
| **Dot** | Outline icons only; a 5 dp Primary dot under the current label | Option; the lightest marker and the easiest to miss |

| Icons | Tabs |
|---|---|
| Today's icons | Dashboard (four tiles), Calendar, Dues (sheet with lines), Settings (prototype polygon gear) |
| **Home & receipt** (default preview) | Home (house), Calendar, Dues (receipt), Settings (native gear) |

Details inside a filled glyph (calendar days, receipt lines, the gear's centre) are drawn in the colour behind the icon, so they read as cut-outs.

### Measurements (agent-computed 2026-12-14, WCAG relative luminance, Focus palette)

| Pair | Light | Dark |
|---|---|---|
| Primary icon/label on surface | 12.03:1 | 12.76:1 |
| Secondary (other tabs) on surface | 6.58:1 | 8.72:1 |
| Primary versus Secondary | 1.83:1 | 1.46:1 |
| Soft tint (14% Primary) on surface | 1.28:1 (#E0E4E0) | 1.48:1 (#364228) |
| Primary on soft tint | 9.36:1 | 8.62:1 |

Primary and Secondary are too close in lightness, especially in dark, for colour alone to mark the current tab. In the filled option, the solid glyph and the bold label carry the state, and the colour change only supports them. The soft tint is decoration beside that signal, not the signal itself. Natively, the selected state must also reach TalkBack through the tab's selected state, whatever marker is chosen.

## Questions for the reviewer

| ID | Question | Prototype default |
|---|---|---|
| NQ1 | Which marker: lime tile, filled icon, soft pill or dot? | Filled icon |
| NQ2 | Adopt the Home and receipt icons and the cleaner gear, or keep today's icons with the new marker? | Home & receipt |
| NQ3 | **"Home" is not where the app opens.** The app starts on Dues: PRD [F02](../../docs/PRD.md#f02-dashboard-rules) states "Dues remains the initial root", and `AppShell` selects Dues before first display. Should Home become the start tab (a PRD change)? Or should the first tab keep a name that does not imply a start page, such as Dashboard, Overview or Summary? Or is a mismatched Home acceptable? | Captioned Home; start tab unchanged |
| NQ4 | With the glass bar, is a marker without a sliding pill (filled, dot) acceptable, given that the slide was part of the glass motion? | Filled; pill hidden, icon settles |

## Observable acceptance (prototype)

| ID | Scenario |
|---|---|
| NS01 | Opening the Focus phone without a stored choice shows Filled icon with Home & receipt. The first caption reads Home and its icon is solid and Primary, with no tile behind it. The glass pill is hidden. Other tabs are outline. The Add disc stays lime and the current caption is bold. |
| NS02 | The filled marker also works on today's bar style and in dark mode. Cut-outs in filled glyphs use the surface colour. |
| NS03 | Soft pill draws a tinted (not lime) 53 × 29 pill behind a filled icon on today's bar. With glass, the sliding pill uses the tint. |
| NS04 | Dot shows outline icons and a dot under the current caption, with no pill. |
| NS05 | Lime with today's icons renders markup identical to today's bar. The proposal icons can also be reviewed with the lime marker. |
| NS06 | The panel shows all four markers in light and dark (8 inert, `aria-hidden` samples with one current tab each and no navigation). Choosing an option from a row name or a control applies it to the phone, updates `aria-pressed` and the note, and survives a reload. |
| NS07 | The interaction lab and the compare cards keep today's bar and captions, and the panel is hidden there. |
| NS08 | Filled, soft and dot fit 320 and 390 px phones in light and dark without overflow, and every caption stays on one line. |

## Decisions (2026-12-15)

| ID | Decision | Source |
|---|---|---|
| NQ1 | Filled icon: the selected tab's glyph is solid and Primary with a bold Primary caption; no pill; lime stays on the Add disc only | User, 2026-12-15 |
| NQ2 | Home & receipt icons, with the cleaner gear | User, 2026-12-15 |
| NQ3 | Caption **Home**; Dues stays the start tab. The page and its routes keep the internal name Dashboard | User, 2026-12-15 |
| NQ4 | Filled marker with the glass bar: no sliding pill; the chosen icon settles | User, 2026-12-15 |

## Native adoption (2026-12-15)

Approach: [plan](plan.md#native-approach-2026-12-15). Contracts: [PRD](../../docs/PRD.md#glass-navigation-and-tab-marker-2026-12-15), [DESIGN bottom bar](../../docs/DESIGN.md#bottom-bar-with-add-action) and [iconography](../../docs/DESIGN.md#6-iconography-and-illustration).

| ID | Scenario | Expected result |
|---|---|---|
| NS09 | Fresh start and relaunch. | The bar reads Home, Calendar, Add, Dues, Settings, and the app opens on Dues. Home shows a house and Dues a receipt with a torn edge. |
| NS10 | Visit each tab in light and dark. | The current tab's icon is solid in Primary and its caption is Primary and bold. Other tabs are outline in Secondary grey with Medium captions. No pill or tile sits behind any icon; the Add disc stays lime. |
| NS11 | Look closely at the filled Calendar, Dues and Settings icons. | Their details (header line and day marks, receipt lines, gear centre) are openings that show the bar surface, not grey or lime marks. |
| NS12 | Choose another tab. | Its filled icon settles from 86% to full size in 420 ms. Nothing moves on first display, and nothing with "Remove animations" on. |
| NS13 | 100% and 130% font scale, on a 320 dp-wide screen. | Every caption stays on one line in its slot. |
| NS14 | TalkBack on each tab. | The current tab is announced as selected, with its caption as its name ("Home", not "Dashboard"). |

NS09–NS11 were reviewed in a browser rendering of the SVGs (agent-observed 2026-12-15); that is not the Android rasterisation or tint.

## Native considerations (from the proposal, 2026-12-14)

- **Marker.** `DuewiseShellRenderer` draws today's lime pill. The filled option removes it and swaps in a selected-state icon per tab: a `StateListDrawable` with `nav_*_filled` drawables for the checked state. The item tint list becomes Primary/Secondary and the active caption text appearance becomes bold.
- **Icons.** New `nav_home.svg`, `nav_dues` receipt and filled variants under `Resources/Images`, on the 2 dp stroke grid in [DESIGN](../../docs/DESIGN.md) (the outline gear already exists).
- **Caption "Home".** This is a product copy change for the tab caption, its accessible name and DESIGN's bar anatomy. It needs a PRD and DESIGN review together with NQ3. The page may keep the internal name Dashboard.
- Phone acceptance in light and dark, at 100% and 130% font scale, and with TalkBack announcing the selected tab.

## Out of scope

Removing captions; changing destinations, order or the Add action; the glass look and motion (see the [glass spec](../glass-nav-transitions/spec.md)). The soft pill, dot and lime-tile options stay prototype-only.
