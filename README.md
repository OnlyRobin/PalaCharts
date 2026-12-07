# PalaCharts Studio

<img src="brand/icon.png" alt="PalaCharts" width="96">

**Open-source charts and central chart management for Home Assistant.** Powered by Apache ECharts; no ApexCharts.js dependency or paid ApexCharts OEM licence. MIT project licence; dependency notices are included.

**Stable release / stabiele versie: v1.0.0.** Based on RC.28. Installed as a custom Marketplace integration; no official catalog approval is claimed.

> [!CAUTION]
> **ALTIJD EERST EEN VOLLEDIGE HOME ASSISTANT-BACK-UP MAKEN.** Maak en download een volledige back-up vóór installatie, updates, conversies en wijzigingen aan dashboards. Exporteer ook de originele grafiek en dashboardconfiguratie voordat je converteert. Controleer of je de back-up kunt terugzetten. Een Studio-herstelbestand vervangt geen volledige Home Assistant-back-up.
>
> **ALWAYS MAKE A FULL HOME ASSISTANT BACKUP FIRST.** Create and download a full backup before installation, updates, conversions or dashboard changes. Export the original chart and dashboard configuration before migrating. Verify that the backup can be restored. A Studio recovery file is not a substitute for a full Home Assistant backup.

## v1.0.0 — First stable release

The owner has approved the first stable release after live RC.28 use and migration of all 22 remaining ApexCharts cards on their installation. The dashboard scan reported 63 PalaCharts, 39 pop-ups and zero remaining ApexCharts across 14 dashboards. This is one installation, not universal compatibility certification. The chart and converter behavior is unchanged from RC.28. Unknown executable logic stays blocked; review converted values and units before removing ApexCharts. See the [release checklist](docs/release-checklist.md) for verified and outstanding tests.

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

The release workflow now requires a real Chromium smoke test using mocked HA APIs, in addition to unit, build, licence and ZIP checks. Studio checks the bundled card version to identify stale/duplicate resources; queued history jobs time out rather than waiting indefinitely. The RC discovery snapshot stops updating the default branch once a stable release exists. Actual HA installation, data parity, timezone behavior and performance must still pass the [stable release checklist](docs/release-checklist.md). At the time of RC.22, no stable release had been published.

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

## Nederlands — installeren via Marketplace

<!-- ha-marketplace:exclude-start -->
[![Open in Home Assistant Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=OnlyRobin&repository=PalaCharts&category=integration)
<!-- ha-marketplace:exclude-end -->

1. **Maak en download ALTIJD eerst een volledige Home Assistant-back-up.** Ga naar **Instellingen → Marketplace**.
2. Open het menu met drie puntjes → aangepaste repositories. Voeg `https://github.com/OnlyRobin/PalaCharts` toe als **Integratie**, niet als Dashboard. Dit is een aangepaste repository, geen officiële catalogusvermelding.
3. Kies **PalaCharts Studio**. Gebruik indien nodig **Andere versie installeren** en selecteer **v1.0.0**. Voor stabiele updates laat je de Pre-release-optie uit. Zet deze alleen aan als je bewust testversies wilt ontvangen.
4. Installeer en herstart Home Assistant als daarom wordt gevraagd. Voeg via **Instellingen → Apparaten & diensten → Integratie toevoegen** PalaCharts Studio toe als die nog niet bestaat. Een bestaande configuratie-entry blijft behouden.
5. Vernieuw de browser. Open **PalaCharts** in de zijbalk of de integratie-instellingen. De integratie bevat de kaart, het beheerpanel en alle iconen. Bij UI-beheerde dashboardresources wordt de kaartmodule automatisch geregistreerd.

### Bestaande Dashboard-installatie overstappen

Marketplace onderscheidt repositorycategorieën. Als PalaCharts al als Dashboard is toegevoegd, maak eerst een back-up en noteer de bestaande resource-URL. Verwijder de oude Dashboard-vermelding/installatie uitsluitend wanneer je klaar bent om de integratie te installeren, voeg dezelfde repository opnieuw toe als Integratie en herstart. Laat de ApexCharts-installatie ongemoeid totdat alle conversies zijn getest. Controleer in **Instellingen → Dashboards → Resources** dat alleen de nieuwe PalaCharts-module actief is; verwijder een achtergebleven oude PalaCharts-resource pas als de nieuwe aanwezig is. Bestaande kaarten met `type: custom:palacharts-card` blijven hetzelfde type gebruiken. De oude kaart kan tijdelijk niet laden tijdens de overstap. De integratie wijzigt geen bestaande dashboardkaarten automatisch.

### YAML-beheerde resources

Voeg bij YAML-resourcebeheer zelf de module toe (voeg dit samen met bestaande configuratie):

```yaml
lovelace:
  resource_mode: yaml
  resources:
    - url: /palacharts_studio_static/palacharts-card.js?v=1.0.0
      type: module
```

Herstart of herlaad de resources. Verwijder geen andere modules. YAML-beheerde dashboards zijn in Studio exporteerbaar maar niet direct bewerkbaar.

## Studio gebruiken

- **Overzicht:** scan dashboards, gewone kaarten, geneste kaarten en Browser Mod-pop-ups. Filter op dashboard, kaarttype of sensor. De tellers zijn aanklikbaar; twaalf grafieken per pagina.
- **Grafiek maken:** selecteer een bestaande bewerkbare dashboardsectie, voeg sensoren toe, kies het grafiektype en bekijk het live voorbeeld.
- **Customizer:** eenvoudige en geavanceerde modus, kleuren, layout, meerdere Y-assen, kleurgrenzen, referentielijnen, zoom en presets (lokaal per browser/gebruiker).
- **Opslaan:** alleen UI-beheerde dashboards. Studio vergelijkt de opgeslagen dashboardconfiguratie met de eerder gescande versie en vraagt bevestiging. Exporteer eerst een dashboardback-up.

## ApexCharts migreren

1. Klik op de ApexCharts-teller en kies **Converteren**.
2. Studio maakt een concept met ondersteunde sensoren, kleuren, aggregatie, assen, grafiekperiode en stijl. Controleer live voorbeeld, eenheden en waarden.
3. Open de conversiedetails. Gewone opmaakverschillen zoals plotOptions blokkeren de conversie niet meer; ondersteunde kleurgrenzen, koptekstkleuren, opacity en gradients worden meegenomen. Niet alle ApexCharts-opties hebben een equivalent.
4. Exporteer de originele ApexCharts-configuratie en een dashboardback-up. Pas de grafiek desgewenst aan.
5. Klik **Converteren & opslaan**. Alleen die kaart wordt op dezelfde plek vervangen, ook in geneste pop-ups. Bij YAML-dashboards exporteer je het concept voor handmatige verwerking.

Onbekende gegevensfuncties zoals willekeurige JavaScript-transforms, data generators, templates en niet-ondersteunde aggregaties kunnen niet betrouwbaar worden geconverteerd. Studio blokkeert dan opslaan; de oorspronkelijke kaart blijft staan. Gecontroleerde bulkconversie is beschikbaar per UI-beheerd dashboard; dynamische templates vereisen individuele controle. Maak altijd eerst een volledige Home Assistant-back-up. Test energie-totalen en historische gegevens extra zorgvuldig; visuele gelijkenis garandeert geen gelijke berekening.

## English — Marketplace installation

Home Assistant 2026.11+ includes Marketplace. Add `OnlyRobin/PalaCharts` as a custom **Integration** repository, make and download a full Home Assistant backup first, then select v1.0.0 (install another version if necessary), install, restart if requested, and add PalaCharts Studio in Devices & services if not already configured. Open its sidebar panel. Leave the Pre-release option off for stable updates; enable it only if you deliberately want to test release candidates. The integration ships the chart and registers the module for storage-mode resources. YAML resource mode requires the module URL shown above. If you already installed the old Dashboard listing, back up first, remove the old listing, re-add as Integration, and ensure only the new PalaCharts resource is loaded. Existing card configurations retain their type. Keep ApexCharts installed until migration is validated.

## Example card

```yaml
type: custom:palacharts-card
header:
  show: true
  title: Temperature
  show_states: true
graph_span: 24h
series:
  - entity: sensor.temperature
    type: area
    curve: smooth
```

## Manual installation / troubleshooting

- [Stable and test releases](https://github.com/OnlyRobin/PalaCharts/releases): `palacharts-integration.zip` is the Marketplace package (files at archive root). `palacharts-studio.zip` is the manual package (extract into the HA configuration directory; contains custom_components/palacharts). The standalone JS asset is retained for existing/manual installations; do not load both versions.
- No icon? Restart Home Assistant and reload the browser; the archive includes local branding.
- Custom element not found? Check the resource URL, restart, reload browser and remove duplicate old PalaCharts resources only after verifying the new module. For YAML resources add it manually.
- Conversion blocked? Read the report, export the original and request support with a redacted sample. Never post credentials or tokens.
- History timeout? Check Home Assistant Recorder availability and reduce the requested history period; no missing data is invented.
- [Issues](https://github.com/OnlyRobin/PalaCharts/issues) · [Development branch](https://github.com/OnlyRobin/PalaCharts/tree/rc) · [Marketplace help](https://www.home-assistant.io/integrations/marketplace/).

## Branches and testing

`rc` contains development source and tests; `stable` contains the stable source; `main` is the verified Marketplace discovery snapshot. RCs remain separate prereleases, not stable releases. CI tests the JavaScript, licences, integration syntax and archive contents. Actual installation, dashboard rendering and conversion on a live Home Assistant instance must be verified separately. Marketplace custom repository installation is not official catalog inclusion.

## Developer reference

See [configuration reference and release history](docs/configuration-history.md) for advanced options and historical development details. The current installation instructions above supersede older release instructions.

[Roadmap and stable release gates](docs/roadmap.md).
