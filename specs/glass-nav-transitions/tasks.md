# Glass tab bar and transitions tasks

See the [spec](spec.md) and [plan](plan.md).

## HTML proposal — 2026-12-14

- [x] Withdrew the first interpretation (a side drawer replacing the bar) after the user's clarification; its files were removed before review and no records were kept.
- [x] Glass bar, sliding highlight, tab cross-slide and push/pop transitions on the selected Focus phone, with a Navigation style control that restores today's bar.
- [x] Browser flow `node tests/browser-check.cjs --glass-nav` passed GN01–GN10. Agent-observed 2026-12-14 in Playwright's `chrome-headless-shell` (build 1255, via `EDGE_PATH`), Linux/WSL2, Node 24.16.0.
- [x] Full browser suite: all six flow groups printed PASS (catalog, interaction lab, essential editor, decision lab, notification lab, glass). The run then ended on one runtime error, `TypeError: Cannot read properties of null (reading 'amount')` in `validate()` via the `focusout` handler after an editor closed. The same error appeared in the baseline run before this work. It is pre-existing and not fixed here. Agent-observed, same environment.
- [x] Node unit tests unchanged and passing: model 8, essential model 3, catalog 6, decision lab 7, notification lab 4.
- [x] Visual review of generated screenshots (ignored `.qa/glass-nav-*.png`): the dashboard, mid-way frames of a tab switch, a push and a pop, and Dues at 390 px in light and dark. Fixed during review: the extra control made the toolbar overflow at 390 px; the row now wraps.
- [ ] User review of the prototype and answers to GQ1–GQ4.

Limits: a desktop browser's frame rate and blur cost say nothing about the Android app.

## Native follow-ups (not started, need approval)

- [ ] Calendar lag: measure the Release Calendar tab switch, then reuse the month cells instead of rebuilding them ([analysis](spec.md#related-report-calendar-lag-in-the-release-build)).
- [ ] If adopted: DESIGN motion/bar update, SDD Shell rendering notes, Android blur and transition implementation, tests and phone acceptance with frame timing.
