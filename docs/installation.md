# Installation & troubleshooting

> [!CAUTION]
> 🔴 **ALTIJD EERST EEN VOLLEDIGE HOME ASSISTANT-BACK-UP MAKEN!**
> Maak en download een volledige back-up vóór installatie, updates, conversies en dashboardwijzigingen. Controleer of je deze kunt terugzetten. Een Studio-herstelbestand vervangt geen volledige Home Assistant-back-up.
>
> 🔴 **ALWAYS MAKE A FULL HOME ASSISTANT BACKUP FIRST!**
> Create and download a full backup before installing, updating, migrating or editing dashboards. Verify that it can be restored. A Studio recovery file is not a substitute for a full Home Assistant backup.

## Nederlands — installeren via Marketplace

<!-- ha-marketplace:exclude-start -->
[![Open in Home Assistant Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=OnlyRobin&repository=PalaCharts&category=integration)
<!-- ha-marketplace:exclude-end -->

1. **Maak en download ALTIJD eerst een volledige Home Assistant-back-up.** Ga naar **Instellingen → Marketplace**.
2. Open het menu met drie puntjes → aangepaste repositories. Voeg `https://github.com/OnlyRobin/PalaCharts` toe als **Integratie**, niet als Dashboard. Dit is een aangepaste repository, geen officiële catalogusvermelding.
3. Kies **PalaCharts Studio**. Gebruik indien nodig **Andere versie installeren** en selecteer de nieuwste gepubliceerde stabiele versie. Voor stabiele updates laat je de Pre-release-optie uit. Zet deze alleen aan als je bewust testversies wilt ontvangen.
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
    - url: /palacharts_studio_static/palacharts-card.js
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

Home Assistant 2026.11+ includes Marketplace. Add `OnlyRobin/PalaCharts` as a custom **Integration** repository, make and download a full Home Assistant backup first, then select the latest published stable version (install another version if necessary), install, restart if requested, and add PalaCharts Studio in Devices & services if not already configured. Open its sidebar panel. Leave the Pre-release option off for stable updates; enable it only if you deliberately want to test release candidates. The integration ships the chart and registers the module for storage-mode resources. YAML resource mode requires the module URL shown above. If you already installed the old Dashboard listing, back up first, remove the old listing, re-add as Integration, and ensure only the new PalaCharts resource is loaded. Existing card configurations retain their type. Keep ApexCharts installed until migration is validated.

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

See [configuration reference and release history](configuration-history.md) for advanced options and historical development details. The current installation instructions above supersede older release instructions.

[Roadmap and stable release gates](roadmap.md).
