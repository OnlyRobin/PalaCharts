# PalaCharts Studio v1.0.0 — Stable

> [!CAUTION]
> **ALTIJD EERST EEN VOLLEDIGE HOME ASSISTANT-BACK-UP MAKEN.** Maak en download een volledige back-up vóór installatie, updates, conversies en wijzigingen aan dashboards. Exporteer ook de originele grafiek en dashboardconfiguratie voordat je converteert. Controleer of je de back-up kunt terugzetten. Een Studio-herstelbestand vervangt geen volledige Home Assistant-back-up.
>
> **ALWAYS MAKE A FULL HOME ASSISTANT BACKUP FIRST.** Create and download a full backup before installation, updates, conversions or dashboard changes. Export the original chart and dashboard configuration before migrating. Verify that the backup can be restored. A Studio recovery file is not a substitute for a full Home Assistant backup.

First stable release, based on the owner-tested RC.28. Includes the independent Apache ECharts engine, central Studio, chart Customizer, nested pop-ups, reviewed single/batch migration, backup and guarded recovery, dynamic template previews and local branding.

- Install via Home Assistant Marketplace as a custom **Integration**: `OnlyRobin/PalaCharts`. Home Assistant 2026.11.0+.
- Existing PalaCharts cards keep their type and settings. Restart Home Assistant and refresh the browser after updating.
- Keep ApexCharts installed until all conversions and values are verified. Unsupported JavaScript remains blocked; some styling differs. YAML dashboards are export-only in Studio.
- Full automated tests (including mock HA Chromium and ZIP validation) gate publication; broader live testing remains outstanding. No official Marketplace catalog approval is claimed.
- Issues: https://github.com/OnlyRobin/PalaCharts/issues — include version and redacted diagnostics, never credentials.
