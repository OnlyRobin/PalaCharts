# Migration Center — ApexCharts → PalaCharts

[← Documentation](README.md) · [Configuration](configuration.md) · [Backup & restore](backup-restore.md)

> [!CAUTION]
> 🔴 **ALTIJD EERST EEN VOLLEDIGE HOME ASSISTANT-BACK-UP MAKEN!**
> Maak en download een volledige back-up vóór installatie, updates, conversies en dashboardwijzigingen. Controleer of je deze kunt terugzetten. Een Studio-herstelbestand vervangt geen volledige Home Assistant-back-up.
>
> 🔴 **ALWAYS MAKE A FULL HOME ASSISTANT BACKUP FIRST!**
> Create and download a full backup before installing, updating, migrating or editing dashboards. Verify that it can be restored. A Studio recovery file is not a substitute for a full Home Assistant backup.

## Nederlands — stap voor stap

1. Open PalaCharts Studio, klik Opnieuw scannen en selecteer de ApexCharts-teller of Migration Center.
2. Kies één dashboard. Open eerst een grafiek via Individueel bekijken / Converteren.
3. Bekijk de conversiemeldingen en vergelijk het live voorbeeld met de oude grafiek: periode, sensoren, eenheden, waarden, assen, aggregatie, negatieve waarden en kleuren.
4. Exporteer de originele ApexCharts-configuratie en een dashboardback-up.
5. Klik Converteren & opslaan en bevestig. Controleer de echte grafiek op het dashboard.
6. Gebruik daarna eventueel bulkconversie. Laat ApexCharts geïnstalleerd totdat alle dashboards en pop-ups gecontroleerd zijn.

## English — step by step

Rescan Studio, select a dashboard in Migration Center and open an individual conversion. Review the report and compare the preview with the original: range, entities, units, axes, data, aggregation and signed values. Export original chart/dashboard configuration, confirm Convert & save, then verify the real dashboard. Only then consider batch conversion. Keep ApexCharts installed until verification is complete.

## Understand the report

| Status | Meaning / Action |
|---|---|
| No known deviations | No mapped incompatibility detected; still review values |
| Review required / Controle vereist | One or more differences; compare and approve before saving |
| Individual template review | Dynamic expressions need their original wrapper and individual preview |
| Blocked / Geblokkeerd | Unsupported or invalid configuration; original stays unchanged |

A disabled save button can mean unsupported data logic, missing preview, an invalid period, unapplied JSON, read-only dashboard, stale versions or missing template approval. See [troubleshooting](troubleshooting.md).

## Batch conversion

Choose one editable (storage) dashboard. Select charts without warnings automatically or manually select reviewed compatible charts (up to 100 per batch). Blocked/dynamic cards are excluded. Export and review before confirmation. Studio downloads a dashboard backup before replacement, rechecks the current configuration, and replaces selected cards in their original positions. Rescan and verify each result. YAML dashboards must be changed manually using exported concepts.

## Compatibility

| Original option | PalaCharts approach |
|---|---|
| Entity, names, units, time span, common line/area/column | Native settings |
| Scatter, pie, donut, radialBar | Supported chart families; review visual/semantic differences |
| Grouping, history, Recorder statistics | Supported subset; compare actual data and bucket boundaries |
| Common axes, numeric/soft/relative bounds | Mapped; ambiguous multi-axis mappings can block |
| Colors, selected stroke/fill/gradient/legend settings | Mapped where recognized; styling differences may remain |
| Brush | Approximated by zoom slider and supported initial selection span |
| Horizontal reference lines | Supported fixed and recognized entity references; layering may differ |
| Recognized forecast generators | Converted to attribute_points mappings |
| Recognized sign transforms and state rules | Converted to invert, value_transform or value_map where recognized |
| Arbitrary JavaScript, unsupported generators/transforms, ambiguous data settings | Blocked; no execution |
| ApexCharts-specific card_mod CSS and chart library internals | Review manually; DOM and rendering engine differ |

Not every option is recognized, and warning-free does not mean exact parity. The converter is a compatibility layer, not a license to run arbitrary legacy code.

## Dynamic template cards

When an existing config-template-card wrapper is recognized, the original expressions and wrapper are retained. For supported negative-day-offset input_number expressions, Studio fills preview values from current helpers (including recognized parseInt title pattern). Review the preview and select Convert preserving variables; confirm the save.

For unknown expressions or unavailable helpers, enter appropriate sample values (e.g. 24h for a period or -1d for an offset), load the preview and explicitly approve preservation of variables. Preview values do not replace saved expressions. Keep the existing wrapper and its entity dependencies. PalaCharts does not evaluate arbitrary template JavaScript itself. Bulk conversion remains blocked for dynamic cards.

NL: Bij dynamische kaarten hoef je niet zelf dagselecties te vervangen. Gebruik actuele helperwaarden voor het voorbeeld en controleer na opslaan of de originele dagselector nog werkt.

## When conversion is blocked

Export the blocked chart report or original chart configuration. Remove credentials, tokens, private URLs and unnecessary personal data before sharing. Open an issue with the unsupported option, expected behavior and a minimal reproducible example. Do not bypass a blocker just to save a chart that looks similar.
