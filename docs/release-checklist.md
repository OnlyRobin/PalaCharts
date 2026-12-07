# Stable release gate — v1.0.0

A release candidate is not a stable release. Do not mark an RC as stable or publish a stable tag until all gates below have evidence. Record the HA version, browser, test date and results. Do not claim real HA tests from mocked browser results.

## Automated gate
- [ ] Unit tests, syntax, dependency licenses and actual ECharts build
- [ ] Chromium smoke test with mock HA: Canvas, tooltip colors, single/batch conversion and undo
- [ ] Integration ZIP files, manifest, versioned imports, local branding
- [ ] Review changes and validate release assets and checksums

## Live Home Assistant gate
- [ ] Fresh Marketplace Integration install, setup, dashboard resource registration and branding
- [ ] Upgrade from prior RC with existing dashboards, no duplicate resource; rollback using backup
- [ ] Existing dashboards and nested Browser Mod pop-ups on desktop, tablet and phone
- [ ] Individual and reviewed batch conversion, compare original values and units, including energy counters, negative readings, time buckets, DST and browser vs HA time zone
- [ ] Missing history, unavailable states, Recorder timeout and reconnection
- [ ] Confirm backup export, guarded restore, read-only YAML dashboard behavior, permission boundaries
- [ ] Verify tooltip colors, zoom, labels, light and dark themes, keyboard and reduced motion
- [ ] Performance comparison using Studio diagnostic export; do not infer savings from test results alone

## Publication
- [ ] Prepare a versioned stable source commit only after the above.
- [ ] Build/test the exact stable commit; publish a new stable semantic-version tag and assets explicitly, never mutate an existing RC tag.
- [ ] Publish the verified stable integration discovery snapshot to main, with the same stable version and README.
- [ ] Test Marketplace stable installation and RC opt-in separately. RC workflow must never overwrite main after the first stable release; RC packages remain available as prerelease tags.
- [ ] Keep all features free and open source. State known limitations honestly.

No automatic stable release exists. The prerelease workflow only publishes version strings matching x.y.z-rc.N. The discovery snapshot checks for a published stable release and skips RC updates once one exists.
