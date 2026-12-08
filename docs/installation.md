# Installation & updates / Installatie en updates

[← Documentation](README.md) · [Troubleshooting](troubleshooting.md)

> [!CAUTION]
> 🔴 **ALTIJD EERST EEN VOLLEDIGE HOME ASSISTANT-BACK-UP MAKEN!**
> Maak en download een volledige back-up vóór installatie, updates, conversies en dashboardwijzigingen. Controleer of je deze kunt terugzetten. Een Studio-herstelbestand vervangt geen volledige Home Assistant-back-up.
>
> 🔴 **ALWAYS MAKE A FULL HOME ASSISTANT BACKUP FIRST!**
> Create and download a full backup before installing, updating, migrating or editing dashboards. Verify that it can be restored. A Studio recovery file is not a substitute for a full Home Assistant backup.

## Requirements / Vereisten

- Home Assistant **2026.11.0 or later** (Marketplace integration target).
- A Home Assistant administrator account for Studio and dashboard management.
- Recorder/history enabled for historical data; long-term statistics must exist for the selected sensor and statistic.
- Browser Mod is optional and separate; only needed for examples that use its pop-up actions.

PalaCharts is a custom Marketplace repository, not an official catalog listing. Install one integration: the card and Studio are bundled. Do not install the same card separately unless intentionally using the standalone route.

## Nederlands — Marketplace

1. Maak en download een volledige HA-back-up.
2. Open **Instellingen → Marketplace → Via link toevoegen**. Voeg `https://github.com/OnlyRobin/PalaCharts` toe als **Integratie**.
3. Open PalaCharts Studio, kies de nieuwste gepubliceerde stabiele versie en installeer. Laat Pre-release uit voor stabiele updates.
4. Herstart Home Assistant als daarom wordt gevraagd.
5. Klik **Instellen** in Marketplace, of ga naar **Instellingen → Apparaten & diensten → Integratie toevoegen → PalaCharts Studio**. Rond de configuratie af. Bestaat de integratie al, voeg deze dan niet dubbel toe.
6. Vernieuw de browser (op desktop Ctrl+F5) en open **PalaCharts** in de zijbalk.
7. Maak een testgrafiek. Controleer Studio- en converterversie bovenaan het scherm.

## English — Marketplace

1. Create and download a full HA backup.
2. Open **Settings → Marketplace → Add via link**. Add `https://github.com/OnlyRobin/PalaCharts` as an **Integration**.
3. Install the latest published stable version of PalaCharts Studio. Leave Pre-release disabled for stable updates.
4. Restart Home Assistant when requested.
5. Select **Configure** in Marketplace, or use **Settings → Devices & services → Add integration → PalaCharts Studio**. Do not create a duplicate entry if already configured.
6. Refresh your browser and open **PalaCharts** from the sidebar.
7. Create a test chart and verify the Studio and converter versions shown in its header.

## Existing Dashboard installation / Oude Dashboard-installatie

Older RC installations could be registered as a Dashboard repository. Back up HA and record the old resource URL first. Remove the old PalaCharts Dashboard installation only when ready to install the integration. Re-add the repository as Integration and restart. In Dashboard Resources, verify the new module exists before removing the obsolete PalaCharts resource. Keep unrelated resources, including ApexCharts. Cards using `custom:palacharts-card` retain their type; they may temporarily fail to load during the switch. No existing charts are automatically converted.

NL: verwijder uitsluitend de oude PalaCharts-resource nadat de nieuwe zichtbaar is. Laat ApexCharts staan tot alle grafieken gecontroleerd zijn.

## Dashboard resource modes

UI/storage-managed resources: integration setup registers its own module automatically and updates its versioned URL. It does not remove other resource entries.

YAML-managed resources: merge the following into the existing Home Assistant configuration. Do not replace other resources.

```yaml
lovelace:
  resource_mode: yaml
  resources:
    - url: /palacharts_studio_static/palacharts-card.js?v=1.0.0
      type: module
```

Update the version query when installing a newer version and reload/restart as appropriate. YAML-managed dashboards are export-only in Studio; edit their source files manually.

## Manual installation / Handmatig

**Integration:** download `palacharts-integration.zip` from the exact published release. Extract its contents into `/config/custom_components/palacharts/` (the manifest must be directly in that directory). Preserve bundled assets and notices. Restart HA and configure the integration as above.

**Standalone card:** download `palacharts-card.js` and `THIRD_PARTY_NOTICES.txt` from the same release. Place the JS under `/config/www/`, retain the notices, and add `/local/palacharts-card.js?v=1.0.0` as a JavaScript module in Dashboard Resources. This provides the card only, not central Studio. Do not load this alongside the bundled integration card.

## Updating / Bijwerken

Back up first. Install the new version through Marketplace, restart HA and refresh all clients if necessary. Check the version and test a chart before migrating more dashboards. Enable Pre-release only if you deliberately want an RC. Do not downgrade blindly: review configuration compatibility and keep the original backups.

If uninstalling, first export and remove or replace dependent cards, back up HA, then remove the integration and its dedicated resource if still present. Unloading Studio does not automatically remove the chart resource. Do not delete Recorder data.

[Create your first chart →](studio.md)
