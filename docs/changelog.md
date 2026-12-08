# PalaCharts Studio — Changelog

See [GitHub Releases](https://github.com/OnlyRobin/PalaCharts/releases) for published versions and downloads. Historical notes may describe limitations that were addressed later. Follow the [current README](https://github.com/OnlyRobin/PalaCharts/blob/main/README.md) for installation.

## v1.0.0 — First stable release (7 December 2026)

The first stable release was published following owner approval after live RC.28 use and migration of all 22 remaining ApexCharts cards on their installation. The dashboard scan reported 63 PalaCharts, 39 pop-ups and zero remaining ApexCharts across 14 dashboards. This is one installation, not universal compatibility certification. The chart and converter behavior is unchanged from RC.28. Unknown executable logic stays blocked; review converted values and units before removing ApexCharts. See the [release checklist](release-checklist.md) for verified and outstanding tests.

Full stable notes: [v1.0.0](release-v1.0.0.md). User documentation: [documentation index](README.md).

## RC.28 — Smart template migration

Studio recognizes literal negative day-offset expressions using input_number states (including the parseInt title pattern) inside existing config-template-card wrappers. Current helper values are loaded for preview on opening; refresh them with the helper refresh button. When every expression is recognized, review the graph and use Convert preserving variables. The confirmation saves the original expressions, not the sample values. Unknown expressions and unavailable helpers require manual sample values and explicit review. Batch migration remains blocked for dynamic cards. No arbitrary JavaScript is evaluated. Dutch template migration messages are provided; technical option paths remain visible for troubleshooting.

## RC.27 — Monthly chart migration

Month and year duration aliases are accepted in graph spans, aggregation and offsets. These use the same fixed average duration as the ApexCharts duration parser (365.25 days/year, one twelfth per month), not exact calendar-month buckets. For calendar-month totals use monthly Recorder statistics when available. Migration Center validates converted configurations before enabling selection and Studio shows preview configuration errors next to the chart. The original chart remains unchanged until a successful save.

## RC.26 — Forecast and energy migration

- Legacy forecast array generators matching a narrowly recognized shape are converted to declarative attribute mappings; future points and source limit are retained, and invalid values remain missing.
- Known rounded rain-axis maximum and matching conditional reference lines use local chart data rather than shared global variables. Layering and exact axis extent can differ.
- The common negative-production transform is translated into a data-only mode before aggregation. Unavailable readings remain gaps rather than zero.
- Exact state-reference templates in Y-axis annotations become entity-driven lines. General dynamic chart templates still require individual preview and explicit review in their existing config-template-card wrapper; bulk migration does not replace them.
- Unknown executable functions remain blocked. Review warnings, duplicate legend names and live output before saving.

## RC.25 — Solar and advanced migration

The converter supports `show.in_header: raw` (untransformed current entity state), numeric or entity-driven Y-axis reference lines, and a narrow declarative translation of fixed-decimal axis formatters with literal unit suffixes. `annotations.position` is a review warning; drawing order may differ. Legacy top-level zoom and toolbar flags are mapped. Unknown JavaScript is never executed. Original units and aggregation are retained; check that power and energy use appropriate units and axes. Other style warnings still require review.

## RC.24 — Form accessibility and browser diagnostics

Studio and the chart Customizer now use stable, named and labelled input fields, including migration checkboxes, filters, color controls, template values and JSON editing. Browser tests check these fields inside the component shadow roots for missing and duplicate identifiers and missing labels. This addresses browser form diagnostics, not unsupported ApexCharts conversion logic. Remaining blocked charts can be exported from Migration Center for analysis.

## RC.23 — Advanced migration compatibility

Automatic, numeric, soft (~50) and relative (|+10|) Y-axis bounds are supported. Legacy single-axis settings, explicitly mapped multi-axis settings and simple numeric Y-axis reference lines are translated. Brush is approximated with the PalaCharts zoom slider, not an identical overview chart. Exact recognized negative transforms and the known Buienalarm/Buienradar forecast generator shape are translated without executing code. Unknown transforms, generators, ranged annotations and ambiguous axes remain blocked. Review warnings and verify values before saving.

Studio detects unresolved template expressions, offers preview-only values and preserves the raw expressions on individual save only inside a recognized config-template-card wrapper with explicit confirmation. Batch conversion does not process unresolved templates. The sample preview is not the live wrapper state. Actual dashboard exports are needed to verify unsupported variants. Migration Center can export remaining blocked chart configurations per dashboard; review private data before sharing. Unsupported data functions no longer show an incorrect raw-history preview.

## RC.22 — Final release candidate

The release workflow now requires a real Chromium smoke test using mocked HA APIs, in addition to unit, build, licence and ZIP checks. Studio checks the bundled card version to identify stale/duplicate resources; queued history jobs time out rather than waiting indefinitely. The RC discovery snapshot stops updating the default branch once a stable release exists. Actual HA installation, data parity, timezone behavior and performance must still pass the [stable release checklist](release-checklist.md). At the time of RC.22, no stable release had been published.

## RC.21 — Performance & recovery

A per-connection FIFO limits client-side history requests to four active and 100 queued; identical requests are shared. WebSocket timeouts cannot cancel already submitted HA server work. Attribute history is not retained in the recent cache. Optional `appearance.reduce_points: true` reduces only eligible raw line/area rendering, preserving endpoints, extrema and gap boundaries; tooltips, summaries and extrema use full prepared data. It never reduces step, stacked, mapped, threshold, statistics, bar or aggregated data. Failed full refreshes retain the last successful chart with an explicit stale-history notice and backoff (maximum two minutes); partial failures are still reported per series. Export chart diagnostics from Studio's live preview, without sensor names or values. Incremental history is intentionally deferred until range and aggregation equivalence can be proven.

## RC.20 — Studio Management

Studio now has dedicated tabs for charts, Migration Center, Design Studio, Backup & Restore, Diagnostics and About. The batch converter operates on one UI-managed dashboard at a time: explicitly choose charts, review warnings, preview individually if needed, and confirm. Unsupported data features remain blocked. Before writing, Studio rechecks the full dashboard snapshot and validates all selected configurations, then downloads a recovery JSON and saves the dashboard in one request. Download success is not guaranteed by the browser. The recovery file contains complete before/after dashboard configurations: keep it private and only import files you trust. Restore is refused if the current dashboard no longer exactly matches the post-change configuration. No atomic compare-and-swap is available. Design defaults are per browser/user and only apply to new charts created in Studio. Diagnostic export includes counts and scan duration, no dashboard configuration. The new UI and HA writes require live testing.

## RC.19 — Premium foundation

New opt-in styles: Pala Premium, AMOLED and Light; Energy, Solar and Temperature palettes; line glow, min/max summary, compact extrema labels, visible-only loading and zoom color mode. Existing chart data and configured series colors are unchanged. The legend uses series colors, single-series zoom follows the series by default unless an explicit accent is set. Recent identical history requests may be reused for up to three seconds, bounded by 20,000 rows per connection. Studio can undo its last successful change in the current panel session only, and only if the dashboard has not changed since. Download the backup before leaving Studio. Reduced-motion preferences are respected. These features require real HA validation.

## RC.18 — tooltip colors

Tooltip dots and numeric values use the series color, including configured thresholds at the hovered historical value. All visible series remain listed, missing values remain marked as unavailable, and hidden series stay hidden. The same color treatment applies to pie, donut and gauge tooltips. Text and CSS colors are safely escaped/normalized. The actual tooltip layout still needs live browser verification.

## RC.17 — converter cache fix

Studio, converter and inventory now use release-specific module URLs. The Studio header shows both the Studio and converter versions. If an old warning persists, verify both show the same installed version, restart Home Assistant after updating, then refresh the browser. Styling-only `experimental.color_threshold` and `apex_config.plotOptions` do not block conversion; actual unsupported data logic still does. Existing dashboard configurations are not changed by the update.


Earlier versions: see [archived RC development history](archive/rc-configuration-history.md).
