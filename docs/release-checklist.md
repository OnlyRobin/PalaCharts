# Release checklist — v1.0.0

[← Documentation](README.md) · [Release](https://github.com/OnlyRobin/PalaCharts/releases/tag/v1.0.0)

## Completed

- [x] Owner approval after live RC.28 use and successful migration on one HA installation.
- [x] RC.28 automated tests (137 passed), build, dependency licensing check, mock HA Chromium smoke and ZIP checks: [run 47896738772](https://github.com/OnlyRobin/PalaCharts/actions/runs/47896738772).
- [x] Exact v1.0.0 workflow completed successfully: [run 47904061861](https://github.com/OnlyRobin/PalaCharts/actions/runs/47904061861).
- [x] Stable tag published, non-draft/non-prerelease; card, integration and Studio archives and notices available; stable Marketplace snapshot published to main.

## Remaining verification (not claimed complete)

- [ ] Independent clean installation, upgrades, rollback and resource registration across HA installations.
- [ ] Wider desktop, phone, tablet, nested popup and accessibility checks.
- [ ] Exact energy/time-bucket/DST parity, missing history and Recorder outages.
- [ ] Independent permission boundaries and backup restoration tests.
- [ ] Long-term performance profiling and broader compatibility coverage.

Mock tests and one live installation do not establish universal data equivalence or bug-free operation.

## Future release policy

Development and RC on rc; approved stable source on stable; verified Marketplace snapshot on main. Publish unique version tags only after successful checks and explicit owner approval for stable. Keep current README and documentation aligned across branches; do not overwrite stable assets for an existing tag. Document known limitations. Never add an ApexCharts.js runtime or execute arbitrary legacy JavaScript.

**Always create a full HA backup before install, update or migration.**
