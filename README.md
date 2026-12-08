# PalaCharts Studio

<img src="brand/icon.png" alt="PalaCharts Studio" width="96">

**Advanced open-source charts and central chart management for Home Assistant.**

Independent chart engine powered by Apache ECharts. No ApexCharts.js runtime or paid ApexCharts OEM licence. MIT project licence; dependency notices are included.

[![GitHub release](https://img.shields.io/github/v/release/OnlyRobin/PalaCharts)](https://github.com/OnlyRobin/PalaCharts/releases/latest) [![License](https://img.shields.io/github/license/OnlyRobin/PalaCharts)](https://github.com/OnlyRobin/PalaCharts/blob/main/LICENSE)

> [!CAUTION]
> 🔴 **ALTIJD EERST EEN VOLLEDIGE HOME ASSISTANT-BACK-UP MAKEN!**
> Maak en download een volledige back-up vóór installatie, updates, conversies en dashboardwijzigingen. Controleer of je deze kunt terugzetten. Een Studio-herstelbestand vervangt geen volledige Home Assistant-back-up.
>
> 🔴 **ALWAYS MAKE A FULL HOME ASSISTANT BACKUP FIRST!**
> Create and download a full backup before installing, updating, migrating or editing dashboards. Verify that it can be restored. A Studio recovery file is not a substitute for a full Home Assistant backup.

## Installatie / Installation — Marketplace

**Home Assistant 2026.11.0+ · Custom integration**

<!-- ha-marketplace:exclude-start -->
[![Open in Home Assistant Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=OnlyRobin&repository=PalaCharts&category=integration)
<!-- ha-marketplace:exclude-end -->

### Nederlands

1. Maak en download eerst een **volledige Home Assistant-back-up**.
2. Open **Instellingen → Marketplace → Via link toevoegen**.
3. Voeg `https://github.com/OnlyRobin/PalaCharts` toe als **Integratie**, niet als Dashboard.
4. Open PalaCharts Studio en installeer de nieuwste gepubliceerde stabiele versie. Voor testversies kun je bewust Pre-release inschakelen.
5. Herstart Home Assistant indien gevraagd. Voeg PalaCharts Studio toe via **Instellingen → Apparaten & diensten → Integratie toevoegen** als het nog niet is ingesteld.
6. Vernieuw de browser en open **PalaCharts** in de zijbalk.

### English

1. Create and download a **full Home Assistant backup**.
2. Open **Settings → Marketplace → Add via link**.
3. Add `https://github.com/OnlyRobin/PalaCharts` as an **Integration**, not a Dashboard.
4. Install the latest published stable version; enable pre-releases only if you want to test.
5. Restart Home Assistant if requested. If not configured, add PalaCharts Studio in **Settings → Devices & services → Add integration**.
6. Refresh your browser and open **PalaCharts** from the sidebar.

This is a custom Marketplace repository, not an official catalog listing. The integration includes the chart, Studio and local branding. UI-managed dashboard resources are registered automatically.

[Manual installation, old Dashboard installations and YAML resources](https://github.com/OnlyRobin/PalaCharts/blob/main/docs/installation.md)

## Documentation / Handleiding

**[Complete documentation — volledige handleiding](https://github.com/OnlyRobin/PalaCharts/blob/main/docs/README.md)**

| Guide / Handleiding | |
|---|---|
| [Installation & updates](https://github.com/OnlyRobin/PalaCharts/blob/main/docs/installation.md) | Installeren, bijwerken, resources |
| [Studio & Customizer](https://github.com/OnlyRobin/PalaCharts/blob/main/docs/studio.md) | Grafieken maken, beheren en vormgeven |
| [Configuration & YAML](https://github.com/OnlyRobin/PalaCharts/blob/main/docs/configuration.md) | Alle beschreven instellingen en geavanceerde opties |
| [Ready-to-use examples](https://github.com/OnlyRobin/PalaCharts/blob/main/docs/examples.md) | Energie, temperatuur, regen, meters, pop-ups |
| [Migration Center](https://github.com/OnlyRobin/PalaCharts/blob/main/docs/migration.md) | ApexCharts veilig converteren |
| [Backup & restore](https://github.com/OnlyRobin/PalaCharts/blob/main/docs/backup-restore.md) | Back-up, exporteren en herstellen |
| [Troubleshooting](https://github.com/OnlyRobin/PalaCharts/blob/main/docs/troubleshooting.md) | Problemen oplossen en diagnose |

## Features

- **PalaCharts Studio:** centrally find, create and edit charts across dashboards, including nested cards and supported Browser Mod pop-ups.
- **Customizer:** simple and advanced visual editor, live preview, themes, colors, gradients, presets, multiple Y-axes, thresholds and reference lines.
- **Chart types:** line, area, column, scatter, pie, donut and radial meters.
- **History and statistics:** aggregation, zoom, historical tooltips, sensor units and performance options.
- **Migration Center:** reviewed individual and batch conversion of compatible ApexCharts configurations, including recognized dynamic templates.
- **Backup & restore:** export original configurations, download dashboard recovery files and guarded undo.
- **Languages:** English and Dutch.

## ApexCharts converteren / Migrate ApexCharts

Maak eerst een volledige Home Assistant-back-up. / Make a full Home Assistant backup first.

1. Open **PalaCharts Studio → Migration Center**.
2. Select a dashboard and open a chart for individual review, or select compatible cards for batch conversion.
3. Review the report and compare the live preview, values, units and aggregation with the original chart.
4. Export the original chart and dashboard configuration, then confirm **Convert & save**.
5. Verify the actual dashboard before removing ApexCharts.

Studio never executes arbitrary legacy JavaScript. Unknown data functions remain blocked. Dynamic templates require individual review; YAML-managed dashboards are export-only. Some visual or aggregation differences can remain. A matching appearance does not guarantee identical calculated values.

## Quick example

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

Replace the example entity with your own sensor.

## Updates & support

Keep Pre-release disabled for stable updates. Back up before updating, restart if requested and refresh the browser. Existing PalaCharts cards retain their card type. Keep ApexCharts installed until your migrations have been verified.

- [Report an issue or request a feature](https://github.com/OnlyRobin/PalaCharts/issues) — include the installed version and redacted diagnostics; never share passwords, tokens or private configuration.
- [Installation & troubleshooting](https://github.com/OnlyRobin/PalaCharts/blob/main/docs/installation.md)
- [Configuration reference](https://github.com/OnlyRobin/PalaCharts/blob/main/docs/configuration.md)

## Project & releases

Independent project inspired by the configuration interface of [RomRider/apexcharts-card](https://github.com/RomRider/apexcharts-card). Powered by [Apache ECharts](https://github.com/apache/echarts). Not a fork or official successor.

`main` = Marketplace snapshot · `stable` = stable source · `rc` = development and test releases. The same README is maintained across branches. Stable publication requires owner approval and successful automated checks; live compatibility may vary.

**[Latest stable release](https://github.com/OnlyRobin/PalaCharts/releases/latest) · [All releases & release notes](https://github.com/OnlyRobin/PalaCharts/releases) · [Full changelog](https://github.com/OnlyRobin/PalaCharts/blob/main/docs/changelog.md)**

[Roadmap](https://github.com/OnlyRobin/PalaCharts/blob/main/docs/roadmap.md) · [Testing and release checklist](https://github.com/OnlyRobin/PalaCharts/blob/main/docs/release-checklist.md) · [MIT licence](https://github.com/OnlyRobin/PalaCharts/blob/main/LICENSE)
