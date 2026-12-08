# Backup & restore / Back-up en herstel

[← Documentation](README.md)

> [!CAUTION]
> 🔴 **ALTIJD EERST EEN VOLLEDIGE HOME ASSISTANT-BACK-UP MAKEN!**
> Maak en download een volledige back-up vóór installatie, updates, conversies en dashboardwijzigingen. Controleer of je deze kunt terugzetten. Een Studio-herstelbestand vervangt geen volledige Home Assistant-back-up.
>
> 🔴 **ALWAYS MAKE A FULL HOME ASSISTANT BACKUP FIRST!**
> Create and download a full backup before installing, updating, migrating or editing dashboards. Verify that it can be restored. A Studio recovery file is not a substitute for a full Home Assistant backup.

## Three different backup types

| Type | Contains / Bevat | Purpose |
|---|---|---|
| Full Home Assistant backup | HA backup according to your selected backup options | Recover the installation; primary safeguard |
| Dashboard or original chart export | Dashboard configuration or single chart JSON | Manual reference/recovery; does not include Recorder history |
| Studio recovery file | Dashboard identity and before/after configurations | Guarded undo/import of a Studio change |

Create the full backup through **Settings → System → Backups** (Instellingen → Systeem → Back-ups), download it and verify you have the required restore credentials. Keep it somewhere separate from the HA host. A dashboard export or recovery file does not replace this step.

## Before editing or converting

Open Studio, export the original chart and dashboard configuration, and keep the files. Review the preview, warnings, units and calculations. Confirm only after the comparison. Studio checks the scanned dashboard against the current version; if it changed, rescan rather than overwrite other edits.

## Undo / Laatste wijziging herstellen

Open **Back-up & herstel → Laatste wijziging herstellen** if an undo record is available. Review the confirmation. Studio restores only if the current dashboard still exactly matches the recorded post-change configuration. A later external edit prevents undo. This protects other changes; do not work around the check by editing the recovery file. The latest in-memory undo is not a durable backup; download the recovery file promptly.

## Import recovery file

Use your own trusted `palacharts-backup-v1` JSON (max 20 MB). Studio identifies the storage dashboard and verifies the current configuration equals the saved after-state. It refuses incompatible or changed dashboards. It does not restore arbitrary YAML dashboards, HA databases or history.

If guarded restore refuses, save the current configuration and use the original chart/dashboard export to manually merge the required changes, or follow HA's own full backup restore process. A full restore can affect other integrations and changes; choose carefully.

NL: Bewaar altijd de volledige HA-back-up én de originele grafiek. Herstel is bewust beveiligd tegen het overschrijven van wijzigingen die later zijn gemaakt. Deel herstelbestanden niet zomaar: ze kunnen volledige dashboardconfiguraties en gevoelige informatie bevatten.
