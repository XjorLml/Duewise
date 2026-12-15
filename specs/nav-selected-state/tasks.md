# Selected tab marker and navigation icons tasks

See the [spec](spec.md) and [plan](plan.md).

## HTML proposal — 2026-12-14

- [x] Selected-tab panel under the Focus phone: lime tile, filled icon, soft pill and dot markers. Icon sets are today's and Home & receipt. The panel compares light and dark side by side, persists the choice and handles the glass pill.
- [x] Browser flow `node tests/browser-check.cjs --nav-tabs` passed NS01–NS08. Agent-observed 2026-12-14 in Playwright's `chrome-headless-shell` (build 1255, via `EDGE_PATH`), Linux/WSL2.
- [x] Full browser suite: all seven flow groups printed PASS (catalog, interaction lab, essential editor, decision lab, notification lab, glass, selected tab). The run then ended on the pre-existing `TypeError: Cannot read properties of null (reading 'amount')` in `validate()` via `focusout`. The [glass tasks](../glass-nav-transitions/tasks.md#html-proposal--2026-12-14) record the same error from the baseline; it is not fixed here. Agent-observed, same environment.
- [x] Node unit tests unchanged and passing (31 across the prototype's `tests/*.test.cjs`). Agent-observed, same environment.
- [x] Visual review of the generated screenshots (ignored `.qa/nav-tabs-*.png`). Reviewed: filled on glass and on today's bar in light and dark, soft on the bar and on glass, dot, and the comparison panel.
- [x] Contrast pairs computed for the [spec table](spec.md#measurements-agent-computed-2026-12-14-wcag-relative-luminance-focus-palette).
- [ ] User review of the prototype and answers to NQ1–NQ4.

Limits: browser rendering of SVG fills and a CSS bold caption are not the Android drawables or text appearance. Nothing was run on a phone.

## Native follow-ups (not started, need decisions and approval)

- [ ] DESIGN bottom bar and icon inventory update; PRD review of the Home caption and the start tab (NQ3).
- [ ] Icons and filled variants, `DuewiseShellRenderer` selected state, tests and phone acceptance (light/dark, 130% font scale, TalkBack).
