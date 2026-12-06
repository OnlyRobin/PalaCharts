# PalaCharts Card

<img src="brand/icon.png" alt="PalaCharts icon" width="96">

Independent open-source dashboard charts for Home Assistant, powered by Apache ECharts. MIT license; runtime dependencies retain their own licenses. **Experimental pre-release only.** No stable version has been published.

<!-- ha-marketplace:exclude-start -->
[![Open in Home Assistant Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=OnlyRobin&repository=PalaCharts&category=plugin)

[Open in HACS (older Home Assistant)](https://my.home-assistant.io/redirect/hacs_repository/?owner=OnlyRobin&repository=PalaCharts&category=plugin)

## Test installation

Add `OnlyRobin/PalaCharts` as a custom Dashboard repository in Marketplace or HACS. Select a published RC if available. The default branch also contains the verified RC.4 test bundle for discovery and fallback, not a stable version. If installation fails, see the manual installation instructions on the [development branch](https://github.com/OnlyRobin/PalaCharts/tree/rc).
<!-- ha-marketplace:exclude-end -->

## Example configuration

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

RC.4 includes the Dutch/English visual editor, PalaCharts branding, theme-aware tooltips, localized sensor values and improved zoom/legend layout. Existing ApexCharts cards can remain installed. Test PalaCharts on a separate dashboard before migrating. Full configuration compatibility and live Home Assistant validation are still in development.

- [Published test versions](https://github.com/OnlyRobin/PalaCharts/releases)
- [Development source and configuration](https://github.com/OnlyRobin/PalaCharts/tree/rc)
- [Report an issue](https://github.com/OnlyRobin/PalaCharts/issues)

No ApexCharts.js dependency. Built JavaScript is delivered as a release asset and the default-branch test snapshot. There is no stable release and no official catalog inclusion yet.
