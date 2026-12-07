# Road to Stable

- RC.19: Premium foundation (appearance, legend/zoom, accessibility, bounded exact-request cache, opt-in lazy loading, guarded session undo).
- RC.20: Studio navigation, per-user defaults, template library, reviewed bulk conversion per dashboard, downloadable recovery files and guarded restore; implemented, pending live tests.
- RC.21: bounded shared request scheduler, opt-in render reduction, chart diagnostics and recovery backoff implemented; incremental fetching deferred pending equivalence tests; live performance profiling outstanding.
- RC.22: real HA integration tests, browser screenshots and accessibility checks, upgrade/rollback, license review, time zone and energy parity, release pipeline separation.
- Stable v1.0.0: publish only after the release gates pass. No automatic stable publication from RC. All functionality remains free/open source.

Do not infer data equivalence from similar-looking charts. Unsupported legacy data functions must remain blocked. Preserve configuration and existing resources; require explicit approval for every migration. Check browser desktop/mobile, popups, Recorder outages, unavailable state, positive and negative energy, DST, light/dark, update and rollback. Validate Marketplace installed and prerelease versions. Maintain an independent project identity.
