# PalaCharts Studio

<img src="brand/icon.png" alt="PalaCharts" width="96">

**Open-source charts and central chart management for Home Assistant.** Powered by Apache ECharts; no ApexCharts.js dependency or paid ApexCharts OEM licence. MIT project licence; dependency notices are included.

**Test release / testversie: v0.1.0-rc.16.** No stable release or official catalog approval yet.

## Nederlands — installeren via Marketplace

<!-- ha-marketplace:exclude-start -->
[![Open in Home Assistant Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=OnlyRobin&repository=PalaCharts&category=integration)
<!-- ha-marketplace:exclude-end -->

1. Maak een Home Assistant-back-up. Ga naar **Instellingen → Marketplace**.
2. Open het menu met drie puntjes → aangepaste repositories. Voeg `https://github.com/OnlyRobin/PalaCharts` toe als **Integratie**, niet als Dashboard. Dit is een aangepaste repository, geen officiële catalogusvermelding.
3. Kies **PalaCharts Studio**. Gebruik indien nodig **Andere versie installeren** en selecteer **v0.1.0-rc.16**. Voor toekomstige testupdates: schakel bij het Marketplace-apparaat de entiteit Pre-release in en zet deze aan.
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
    - url: /palacharts_studio_static/palacharts-card.js?v=0.1.0-rc.16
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

Onbekende gegevensfuncties zoals willekeurige JavaScript-transforms, data generators, templates en niet-ondersteunde aggregaties kunnen niet betrouwbaar worden geconverteerd. Studio blokkeert dan opslaan; de oorspronkelijke kaart blijft staan. Er is geen automatische bulkconversie. Test energie-totalen en historische gegevens extra zorgvuldig; visuele gelijkenis garandeert geen gelijke berekening.

## English — Marketplace installation

Home Assistant 2026.11+ includes Marketplace. Add `OnlyRobin/PalaCharts` as a custom **Integration** repository, select RC.16 (install another version if necessary), install, restart if requested, and add PalaCharts Studio in Devices & services if not already configured. Open its sidebar panel. Enable the Marketplace device's Pre-release entity and switch to receive future test builds. The integration ships the chart and registers the module for storage-mode resources. YAML resource mode requires the module URL shown above. If you already installed the old Dashboard listing, back up first, remove the old listing, re-add as Integration, and ensure only the new PalaCharts resource is loaded. Existing card configurations retain their type. Keep ApexCharts installed until migration is validated.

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

- [Test releases](https://github.com/OnlyRobin/PalaCharts/releases): `palacharts-integration.zip` is the Marketplace package (files at archive root). `palacharts-studio.zip` is the manual package (extract into the HA configuration directory; contains custom_components/palacharts). The standalone JS asset is retained for existing/manual installations; do not load both versions.
- No icon? Restart Home Assistant and reload the browser; the archive includes local branding.
- Custom element not found? Check the resource URL, restart, reload browser and remove duplicate old PalaCharts resources only after verifying the new module. For YAML resources add it manually.
- Conversion blocked? Read the report, export the original and request support with a redacted sample. Never post credentials or tokens.
- History timeout? Check Home Assistant Recorder availability and reduce the requested history period; no missing data is invented.
- [Issues](https://github.com/OnlyRobin/PalaCharts/issues) · [Development branch](https://github.com/OnlyRobin/PalaCharts/tree/rc) · [Marketplace help](https://www.home-assistant.io/integrations/marketplace/).

## Branches and testing

`rc` contains the development source and tests; `main` is the Marketplace discovery snapshot. RCs are prereleases, not stable releases. CI tests the JavaScript, licences, integration syntax and archive contents. Actual installation, dashboard rendering and conversion on a live Home Assistant instance must be verified separately. Marketplace custom repository installation is not official catalog inclusion.

## Developer reference and configuration history

# PalaCharts Card — 0.1.0-rc.9 development preview

An independent Home Assistant Lovelace card using Apache ECharts 6.1.0. No ApexCharts runtime, no CDN. The project is MIT licensed; ECharts and its dependencies retain their respective licenses. Inspired by RomRider's apexcharts-card configuration interface, but this preview uses newly written card code and is not an official fork. See https://github.com/RomRider/apexcharts-card and https://github.com/apache/echarts.

**Not a drop-in replacement yet.** The source is a development preview. It has not been tested against a live Home Assistant instance. Do not remove your existing cards yet. The code only reads Home Assistant history and current state. No configuration changes are sent to Home Assistant.

## Build and install

1. Use Node.js 22.
2. Run `npm install`, `npm run check`, `npm run build`. Commit the generated package-lock.json after reviewing it, and use npm ci for subsequent reproducible builds. The GitHub Actions workflow also builds an artifact on push.
3. Extract the Actions artifact and copy `palacharts-card.js` to `/config/www/palacharts-card.js` in Home Assistant. The JS contains license notices; retain the accompanying notices file as well.
4. Add `/local/palacharts-card.js` as a JavaScript module in Dashboard Resources. Refresh the browser.
5. Create a manual card with the YAML below. Adjust entity IDs.
6. To distribute through HACS, first verify the build and license notices, then publish the JS and notices as GitHub release assets. Add the public repository as a custom Dashboard repository in HACS. HACS validation and installation are not yet tested.

```yaml
type: custom:palacharts-card
header:
  show: true
  title: Temperature
  show_states: true
  colorize_states: true
graph_span: 24h
update_interval: 30s
zoom: true
series:
  - entity: sensor.temperature
    name: Temperature
    type: area
    color: '#4da3ff'
    curve: smooth
    group_by:
      duration: 15m
      func: avg
```

Duration aliases such as `15min`, `10sec`, and `-1h25` are supported, along with ms, s, m, h, d, w. Span alignment uses the browser's local timezone and fixed-duration intervals, which may differ from HA's timezone or DST boundaries.

## Preview compatibility

Implemented in source: line/area/column/mixed, scatter, pie/donut/basic 0–100 radial gauges, multiple numeric Y axes, live header, periodic raw history, numeric attributes, long-term statistics, aggregation (avg/min/max/first/last/sum/diff/delta/median), gap/zero/last fill for grouped data, span alignment and offsets, HA theme text colors, inside/slider zoom, resize and disposal. Aggregations are sample-based, not time-weighted; delta semantics and bucket boundaries may differ from the upstream card. Pie/gauge use current sensor values, not historical aggregation. Unsupported options are not guaranteed to be flagged exhaustively.

Not yet implemented: full apex_config translation, configuration templates, brush, arbitrary JavaScript data generators and transforms, color thresholds, full header actions, annotations, exact HA timezone/calendar aggregation, full visual editor, persistent cache, full visual parity, every original option and HACS verification. No arbitrary JavaScript from YAML is evaluated. Existing cards should be migrated individually and compared side by side.

## Release policy

Development takes place on rc. Only publish prereleases after successful tests and builds. Stable releases require explicit owner approval. Do not add ApexCharts.js or dependencies with OEM redistribution restrictions.

RC builds are published automatically from the rc branch when the package version is an unused `X.Y.Z-rc.N` version and CI passes. HACS custom repository installation is still experimental; use the manual installation instructions above if Marketplace does not offer a test version. Never overwrite an existing RC tag. Bump both package.json and src/core.js for each new RC.

## RC.2 — compatibility and performance

- Batched history/statistics requests, per-connection identical in-flight deduplication, four concurrent query groups, 20-second timeout, per-series failures.
- Hidden tabs stop polling; header updates only when relevant values change; low-performance mode limits pixel ratio and animation.
- Legend selection and relative zoom persist during refresh. Offsets, time_delta, fill_raw, invert, explicit extend_to, float_precision (header), color_list and selected apex_config settings are supported. Other settings are reported when recognized as unsupported; this is not complete compatibility.
- Structured forecast data without executing YAML JavaScript:

```yaml
type: custom:palacharts-card
graph_span: 2h
span:
  start: hour
series:
  - entity: sensor.rain_forecast
    type: column
    attribute_points:
      attribute: forecast
      time_key: time
      value_key: intensity
      time_unit: ms
```

The attribute must contain objects with matching time and value keys, or timestamp/value pairs. Numeric timestamps are milliseconds unless time_unit is s; strings must be parseable date/time values. This is a safe declarative alternative, not a compatible replacement for arbitrary data_generator code. Use `performance_mode: low` on older tablets. No live HA/browser validation yet.

## RC.3 — visual editor
The initial Dutch/English visual editor exposes title, graph period, refresh, chart type, performance, header, legend, zoom, animations and basic series settings. Advanced YAML is preserved. Native input validation and configuration helper tests are included. Browser/HA editor behavior has not been validated in a real installation.

## RC.4 — dashboard polish

![PalaCharts icon](brand/icon.png)

Theme-aware tooltips with locale, Home Assistant timezone and units; separate zoom navigator and scrollable legend; adaptive numeric axes for line and area series (columns retain zero baseline). Branded title icon can be disabled with `header.show_logo: false`. The supplied icon is bundled in the JS, so no remote image is needed at runtime. The Marketplace itself may display a generic dashboard icon.

## RC.5 — rendering and layout repair
Automatic Sections height by default. Existing manually sized cards can set `grid_options: {rows: auto}`. Scatter mode overrides the per-series line/area/column type. Dense raw columns are averaged into display intervals and explicitly labeled; `bar_aggregation: raw` disables this or set `group_by` for exact aggregation. Radial meters display current values and units with configurable min/max; pie/donut accept positive current values only. Editor shows chart-relevant controls with localized labels. Browser/HA regression verification remains necessary.

## RC.6 — shared tooltip and history fidelity
All visible time series are shown in one tooltip. Raw history lines use the last recorded state at or before the cursor, with its sample time when different; unavailable states stay unavailable. Aggregated line values are labeled by their interval start, and scatter/columns/statistics/forecast values without an exact matching time show a dash. No additional history queries on hover. Built-in LTTB downsampling is disabled to avoid losing sparse changes and gaps; large-history performance still needs measurement. Editor offers explicit missing-value handling; default is to preserve gaps. Improved gauge size, chart palette, locale-aware Y-axis labels and entity heading refresh. No stable release.

## RC.7 — PalaCharts Customizer
Three editor tabs: General, Appearance and Series. Four design presets (classic, studio, compact, minimal), five palettes, native color pickers, card padding/radius/background, title and value sizes, header alignment, grid/axis/legend/tooltip controls, zoom mode, animation duration and primary Y-axis settings. Per series: line dash style, point markers, gap connection and max bar width. Default classic keeps RC.6 styling. Connecting gaps is opt-in and does not change the stored measurements or tooltip lookup. Reset appearance preserves data and series configuration. All controls are declarative.

```yaml
appearance:
  preset: studio
  palette: ocean
  radius: 18
  legend_align: center
  grid_style: dashed
  gradient: true
```
Browser/HA visual validation remains necessary.

## RC.8 — Studio

- Per-series color thresholds: a threshold applies from its numeric value upward, with the series color below the first threshold. Six-digit hex colors. Time-series thresholds use ECharts visualMap; they take precedence over area gradients. Radial charts and colorized header values use the current value. 
- Up to four Y-axes can be configured through Studio, with names, side, min/max and series assignments. Axes in use cannot be removed through the editor. 
- Per-series horizontal reference lines (annotations) use that series' Y-axis. 
- Named appearance presets are stored locally per HA user and browser, not synchronized across devices. They do not contain sensor IDs or history. 
- Appearance/header-only configuration updates reuse existing history and chart instances; data-affecting edits still refresh. 

```yaml
yaxis:
  - id: temperature
    name: °C
  - id: power
    name: W
    opposite: true
series:
  - entity: sensor.temperature
    yaxis_id: temperature
    color_threshold:
      - value: 22
        color: '#e8a34c'
      - value: 25
        color: '#ed7887'
    annotations:
      - value: 22
        label: Setpoint
        color: '#e8a34c'
  - entity: sensor.power
    yaxis_id: power
```

No stable release. Live Home Assistant editor validation remains necessary.

Threshold mapping splits the unbounded intervals into identical-color finite intervals to avoid the ECharts 6.1.0 piecewise gradient crash (upstream #21174); the configured numeric color boundaries are unchanged.

## RC.9 — Easy Studio
Simple and Advanced editor modes (editor-only; switching does not change YAML). Studio groups axes, saved styles, thresholds and reference lines by series. Axis side selector, min/max validation, quick period buttons, visual style shortcuts that preserve sensors, reference-line shortcuts initialized with the current sensor value (or zero when unavailable), label alignment and visibility. Labels at explicit axis bounds point inward; out-of-range references are reported and not drawn. Axis titles reserve space. Axis and series appearance edits reuse history. Presets remain local per user/browser. No stable release; live HA visual validation remains necessary.

## RC.10 — popup & dashboard controls
Use PalaCharts as the `content` of an existing Browser Mod popup (Browser Mod is a separate integration). `display_mode: popup` uses a responsive chart height and defaults to zoom and toolbar; `height`, `zoom`, and `toolbar.show` override those defaults. Controls pan and zoom existing data without re-querying history. `now.show`, `now.label`, `now.color` add a time marker within the displayed period. `show.extremas` marks min/max of displayed (possibly aggregated) samples and `show.legend_value` displays the current entity value, not historical hover values. `extend_to: now` no longer creates empty future raw-history buckets. The editor exposes popup mode, toolbar and now line. Popup opening remains Browser Mod's responsibility; live HA verification is required.

```yaml
tap_action:
  action: fire-dom-event
  browser_mod:
    service: browser_mod.popup
    data:
      title: Temperature
      content:
        type: custom:palacharts-card
        display_mode: popup
        now:
          show: true
        series:
          - entity: sensor.temperature
```

## RC.11 — responsive popup width
Popup mode stretches to the available parent width; canvas resizing is coalesced per animation frame and uses the measured plot dimensions. Hidden or zero-size charts wait until a measurable size exists. The Now label is horizontal. Browser Mod controls the outer container; remove fixed `.content` widths (such as `50em`) and use its `wide` style. For Browser Mod versions supporting `popup_styles`, the `card` style can set `.content { width: 100% !important; max-width: none !important; }` if needed. No global dialog styles or forced viewport widths are applied by the card itself. Actual Browser Mod layout still requires live testing.

## RC.12 — state history migration
`value_map` converts raw entity states before aggregation and applies the same mapping to current values. Rules match numeric or string `equals` or numeric `gt`, returning a finite numeric `value`; `default` handles unmatched valid states. Missing, unknown and unavailable states remain gaps before configured fill. No JavaScript expressions are executed. `annotations` may reference `entity`, `label_entity` and `color_entity` (resolved from HA on chart render); `zoom_initial_span` opens a selected historical interval; axes support `interval`, `decimals`, `label_prefix`, `value_labels`. Per-series `show.datalabels` enables formatted data labels. All new settings are YAML options. Live HA testing remains required.

## RC.13 — optional PalaCharts Studio integration (experimental)
The existing Marketplace dashboard card remains a separate install. Download `palacharts-studio.zip` from the RC release, extract into the HA configuration directory (creates `custom_components/palacharts`), restart HA, add PalaCharts Studio under Devices & services, and open the admin-only PalaCharts sidebar panel. Install/update the dashboard card to the same RC separately. Studio scans dashboard configuration through the authenticated Lovelace API, including nested Browser Mod popups and ApexCharts occurrences. YAML and unknown-mode dashboards are read-only; export JSON to edit manually. Storage-mode PalaCharts cards can be edited with the existing visual editor and previewed, or created in existing card lists/sections. Saving checks the full dashboard snapshot for intervening edits and requires confirmation; the HA API does not provide an atomic compare-and-swap. Export a dashboard backup before saving. No direct writes to .storage, no sensor controls, no automatic migration or bulk edits. The panel is an experimental manually installed companion, not a second Marketplace listing. Tooltip values/markers now use series colors, annotation labels use line color, and history timeout is 45 seconds. Live HA setup and editing are not yet verified.

## RC.14 — Studio integration branding
The Studio release ZIP now includes local `custom_components/palacharts/brand/` PNG icons at 256 and 512 px for light/dark themes, generated from the existing PalaCharts logo. Home Assistant 2026.3+ uses local integration branding; square icons also serve as the logo. Update the integration files, restart HA and refresh the browser if the previous placeholder is cached. Existing dashboards and configuration entries do not need to be recreated.

## RC.15 — Studio migration and compact inventory
Convert ApexCharts cards individually in Studio, preview and customize the converted draft, export the original chart or full dashboard backup, and explicitly save in the original nested location on storage dashboards. YAML dashboards remain export-only. Conversion uses an explicit supported-option mapping; unknown styling options are reported, and unsupported data generators, transforms, templates or critical settings block saving. No arbitrary legacy JavaScript is run, no automatic bulk writes, and no removal of the ApexCharts installation. Chart inventory is grouped by dashboard with dashboard/type filters, search and 12 results per page. Review all conversion warnings before saving; full ApexCharts parity is not guaranteed. Live HA testing remains necessary.
