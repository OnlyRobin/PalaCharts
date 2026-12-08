# Troubleshooting / Problemen oplossen

[← Documentation](README.md) · [GitHub Issues](https://github.com/OnlyRobin/PalaCharts/issues)

## Quick checks

| Symptom | Check / solution |
|---|---|
| Studio missing from sidebar | Integration configured? Administrator account? Restart after install; refresh browser |
| Custom element doesn't exist / invalid card type | Check resource URL and module type; avoid duplicate standalone/bundled card; reload |
| Wrong version / converter mismatch | Check Studio and converter header versions, restart HA and refresh all clients; rescan |
| Empty live preview / disabled save | Inspect inline error, configuration, migration blockers and template approval; apply JSON first |
| No history / gaps | Check entity exists, Recorder includes it, history retention and attribute/statistic availability |
| History request timed out | Reduce span, number of series and frequency; inspect Recorder load; avoid many heavy charts |
| Monthly values wrong | Fixed month durations are not calendar buckets; verify monthly Recorder statistics and units |
| Tooltip shows dash | No matching valid measurement; last-state and interval lookup differ from exact lookup |
| Legend hides several curves | Give each series a unique name; duplicate names can share legend control |
| Pop-up only half width | Check Browser Mod outer dialog sizing/fixed content width; use popup display mode |
| Missing logo | Verify header title/show_logo and integration install; refresh frontend; Marketplace rendering can differ |
| YAML dashboard cannot save | Expected: export concept and edit the YAML source yourself |
| Restore refused | Dashboard differs from the saved after-state; merge changes manually, do not bypass guard |

## Performance

Use longer refresh intervals (e.g. 1–2 minutes), narrower periods for busy sensors, appropriate Recorder statistics, low-power mode on tablets, disabled animation and optional lazy loading. Point reduction affects only eligible rendered line/area series and preserves gap boundaries; it is not a general aggregation function. Dense raw bars may be averaged visually. Check the original values before using a chart for calculations.

The engine batches compatible requests, shares identical in-flight requests per authenticated connection and caches eligible results briefly (3 seconds; bounded cache). The scheduler allows four active client requests and a bounded queue. Queue/request timeouts are 45 seconds. Timed-out HA server requests cannot necessarily be cancelled. Hidden documents stop periodic fetches; failed updates can retry with backoff and may retain older data. These are implementation safeguards, not a guarantee of CPU or memory use on every device.

## Diagnostics and issue reports

Open Studio → Diagnose to see version, scan time and errors. Export the diagnostic summary (no dashboard configuration). Individual chart diagnosis and blocked-chart exports may include configuration; review and redact first. Include:
- PalaCharts/Studio/converter and HA versions;
- browser/device and whether dashboard or pop-up;
- expected vs actual behavior and steps to reproduce;
- minimal sanitized YAML/JSON, screenshot and relevant error text.

Never share credentials, tokens, complete private dashboards or private URLs. Do not delete a working ApexCharts configuration or HA backup to reproduce a bug.

**NL:** Begin met versiecontrole, herstart en browservernieuwing. Controleer bij lege grafieken eerst de sensoren en Recorder. Stuur bij een issue een klein, geanonimiseerd voorbeeld en de foutmelding mee.
