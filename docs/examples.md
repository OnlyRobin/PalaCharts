# Examples / Grafiekvoorbeelden

[← Documentation](README.md) · [Configuration reference](configuration.md)

All entity IDs are examples, not entities installed by PalaCharts. Replace them using Home Assistant Developer Tools → States. Make a full backup before editing dashboards. Copy one example into a manual dashboard card, or create it in Studio.

## Temperature / Temperatuur

Indoor and outdoor readings with matching units, gradient, color thresholds and a fixed target.

```yaml
type: custom:palacharts-card
header:
  show: true
  title: Temperature
  show_states: true
  colorize_states: true
graph_span: 24h
zoom: true
appearance:
  preset: premium
  palette: temperature
series:
  - entity: sensor.indoor_temperature
    name: Indoor
    type: area
    curve: stepline
    color: '#ed7887'
    color_threshold:
      - value: 24
        color: '#e8a34c'
    annotations:
      - value: 21
        label: Target
        color: '#35b8a2'
  - entity: sensor.outdoor_temperature
    name: Outdoor
    type: line
    color: '#43d9f4'
```

## Live power / Live vermogen

```yaml
type: custom:palacharts-card
header:
  show: true
  title: Live power
  show_states: true
  colorize_states: true
graph_span: 2h
update_interval: 30s
zoom: true
appearance:
  preset: studio
  palette: energy
series:
  - entity: sensor.grid_power
    name: Grid power
    unit: W
    type: area
    show:
      extremas: true
      legend_value: true
```

## Energy per calendar month / Energie per kalendermaand

Use a Recorder statistic with valid monthly change data. The 7month viewing window is a fixed average-duration span; the Recorder period controls calendar buckets. Confirm your sensor supports change and compare totals before relying on them.

```yaml
type: custom:palacharts-card
header:
  show: true
  title: Monthly energy
graph_span: 7month
span:
  end: month
series:
  - entity: sensor.energy_import_total
    name: Imported
    unit: kWh
    type: column
    statistics:
      type: change
      period: month
  - entity: sensor.energy_export_total
    name: Exported
    unit: kWh
    type: column
    statistics:
      type: change
      period: month
```

## Two Y-axes / Twee Y-assen

```yaml
type: custom:palacharts-card
header:
  show: true
  title: Heat pump
graph_span: 24h
yaxis:
  - id: temp
    name: °C
  - id: power
    name: W
    opposite: true
    min: 0
series:
  - entity: sensor.flow_temperature
    name: Flow
    yaxis_id: temp
    color: '#43d9f4'
  - entity: sensor.heat_pump_power
    name: Power
    type: area
    yaxis_id: power
    color: '#f0b64d'
```

## Operating states / Bedrijfsstanden

Example for a binary switch, not a manufacturer-specific state code. A step line holds the last state; unknown data remains missing.

```yaml
type: custom:palacharts-card
header:
  show: true
  title: Compressor
graph_span: 24h
yaxis:
  - min: 0
    max: 1
    interval: 1
    value_labels:
      '0': Off
      '1': On
series:
  - entity: binary_sensor.compressor_running
    name: Compressor
    unit: ''
    type: area
    curve: stepline
    color: '#e83e8c'
    value_map:
      rules:
        - equals: 'on'
          value: 1
        - equals: 'off'
          value: 0
    extend_to: now
```

## Solar day comparison / Dagvergelijking

```yaml
type: custom:palacharts-card
header:
  show: true
  title: Solar today and yesterday
graph_span: 24h
span:
  start: day
series:
  - entity: sensor.solar_power
    name: Today
    type: line
    extend_to: now
  - entity: sensor.solar_power
    name: Yesterday
    offset: -1d
    type: line
```

## Rain forecast / Regenverwachting

This example requires a forecast attribute containing objects with time and intensity. Adjust the keys to your own integration. Forecast data is read from existing sensor attributes; PalaCharts does not fetch weather forecasts itself.

```yaml
type: custom:palacharts-card
header:
  show: true
  title: Rain forecast
graph_span: 2h
span:
  start: minute
now:
  show: true
series:
  - entity: sensor.rain_forecast
    name: Rain
    unit: mm/h
    type: area
    attribute_points:
      attribute: forecast
      time_key: time
      value_key: intensity
      time_format: date
      future_only: true
      future_hours: 2
```

## Donut and radial meter / Donut en radiale meter

Donut uses current positive parts of a meaningful total.

```yaml
type: custom:palacharts-card
chart_type: donut
header:
  show: true
  title: Power distribution
series:
  - entity: sensor.heating_power
    name: Heating
  - entity: sensor.other_power
    name: Other
```


```yaml
type: custom:palacharts-card
chart_type: radialBar
header:
  show: true
  title: Battery
series:
  - entity: sensor.battery_level
    name: Battery
    unit: '%'
    min: 0
    max: 100
    color: '#36dc78'
```

## Browser Mod pop-up

Requires Browser Mod installed separately. Put this tap_action on a card that supports it; it is not a standalone PalaCharts card. The outer dialog width is controlled by Browser Mod.

```yaml
tap_action:
  action: fire-dom-event
  browser_mod:
    service: browser_mod.popup
    data:
      title: Temperature history
      content:
        type: custom:palacharts-card
        display_mode: popup
        header:
          show: true
          title: Temperature
          show_states: true
        graph_span: 7d
        zoom: true
        toolbar:
          show: true
        series:
          - entity: sensor.temperature
            type: area
            curve: stepline
```

## Tablet / kiosk profile

For an older tablet, try low power mode and a longer refresh interval. Lazy loading and point reduction are optional; compare the result with your original chart.

```yaml
type: custom:palacharts-card
performance_mode: low
animation: false
graph_span: 24h
update_interval: 2m
appearance:
  preset: compact
  lazy_load: true
  reduce_points: true
series:
  - entity: sensor.temperature
    type: line
```

