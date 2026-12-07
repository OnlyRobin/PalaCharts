# Stable release gate — v1.0.0

## Owner approval and evidence — 2026-12-07
The repository owner explicitly approved v1.0.0 after reporting RC.28 works well. The live scan showed 14 dashboards, 63 PalaCharts, 39 pop-ups and zero remaining ApexCharts. This is a practical live test on one installation, not a complete certification. Owner approval accepts the remaining verification gaps for this first stable release.

## Automated gate
- [x] RC.28: 137 tests passed, zero failures; dependency license check, ECharts build, Chromium smoke test with mock HA, integration ZIP and branding checks passed ([run 47896738772](https://github.com/OnlyRobin/PalaCharts/actions/runs/47896738772)).
- [ ] Exact v1.0.0 build: enforced by CI before stable publication; see the Actions run for results.

## Live Home Assistant gate
- [x] Owner reported successful RC.28 use and conversion; no unusual behavior observed.
- [ ] Independent verification of fresh stable install and upgrade, rollback and resource registration.
- [ ] Desktop/tablet/phone, nested pop-ups, exact energy/time bucket/DST parity, missing history and Recorder outages.
- [ ] Permission boundaries, backup restoration, light/dark, keyboard and reduced motion.
- [ ] Long-term performance profiling and broader compatibility testing.

## Publication
Stable source is versioned separately on stable; CI must pass before publishing a new stable tag and the matching Marketplace snapshot. RC releases remain prereleases; after the first stable release the RC snapshot job cannot update main. Never overwrite an existing version. Official catalog inclusion is not claimed.

**Always make and download a full Home Assistant backup before installing, updating or migrating.** Export dashboard/chart configuration as well. Mock tests do not prove live HA data equivalence.
