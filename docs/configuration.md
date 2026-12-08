# Configuration reference / Configuratiehandleiding

[← Documentation](README.md) · [Visual editor](studio.md) · [Examples](examples.md)

Current stable baseline: **v1.0.0**. These options are implemented by PalaCharts. This is not a complete ApexCharts or ECharts option passthrough. Use the visual editor for normal settings and YAML for advanced cases. Unknown options may be ignored or reported; verify behavior.

## Minimal card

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

Replace entity IDs in all examples.

## Card options

| Key | Values / default | Explanation |
|---|---|---|
| `type` | `custom:palacharts-card` | Required card type |
| `series` | Non-empty array | Entity IDs or series objects |
| `chart_type` | line (default), scatter, pie, donut, radialBar | Time chart supports mixed per-series line/area/column |
| `graph_span` | 24h default | Positive duration of displayed period |
| `span.start`, `span.end` | minute, hour, day, week, month, year | Anchor time window to start or end of local calendar period; normally choose one |
| `span.offset` | Duration, positive/negative | Shift entire time window |
| `update_interval` | 30s default; minimum 1s | History refresh interval; prefer longer periods for heavy cards |
| `display_mode` | popup or default dashboard | Responsive popup plot; no dialog is opened automatically |
| `height` | Numeric pixels or CSS height string | Override automatic plot height |
| `zoom` | true/false | Enable zoom/navigation |
| `zoom_initial_span` | Positive duration | Initial visible window, without changing history request span |
| `toolbar.show` | true/false | Pan, +/- and reset controls; requires zoom on time charts |
| `now.show`, `now.label`, `now.color` | Boolean, string, color | Current-time marker within displayed period |
| `animation` | true/false | Chart animation |
| `performance_mode` | normal / low | Low mode limits canvas pixel ratio and animation |
| `stacked` | true/false | Stacking; use matching units and compatible series |
| `locale` | e.g. nl-NL | Override display locale |
| `show.legend` | true/false | Legend visibility |
| `all_series_config` | Object | Shared series defaults; individual settings override |
| `color_list` | Array of colors | Optional series color defaults |
| `grid_options` | HA grid options | Automatic rows or manually sized Sections cards |

### Header

`header.show` enables the header; `header.title` is the optional title; `header.show_logo: false` hides the logo; `header.show_states` shows live values; `header.colorize_states` uses series/threshold colors. A series can hide its own header value.

### Series options

| Key | Meaning |
|---|---|
| `entity` | Required entity ID |
| `name`, `unit`, `float_precision` | Display name, unit override, 0–10 decimal places |
| `type` | line, area or column (time chart); other chart families use card chart_type |
| `color`, `curve` | Color; straight, smooth or stepline |
| `stroke_width`, `line_style` | Width, solid/dashed/dotted |
| `opacity`, `gradient` | Area opacity 0–1, optional gradient |
| `show_points`, `symbol_size` | Line/area markers; point size (also scatter) |
| `bar_width`, `bar_aggregation` | Max bar width; auto or raw for dense bars |
| `yaxis_id` | Link to a named Y-axis |
| `min`, `max` | Radial gauge limits |
| `attribute` | Numeric entity attribute rather than state history |
| `statistics` | Recorder statistic source, with type and period |
| `group_by` | Aggregate samples, see below |
| `fill_raw` | null (gaps), last or zero; quote 'null' when writing the string |
| `connect_nulls` | Visually connect gaps on line/area; does not create stored measurements |
| `offset` | Non-positive duration: request earlier data and align it on current time axis |
| `time_delta` | Shift plotted timestamps |
| `invert` | Reverse numeric sign |
| `extend_to` | false, now, end (true = end); extend last valid line/area value |
| `show.in_chart`, `show.in_header` | Show/hide series in plot/header; in_header also accepts raw for untransformed entity state |
| `show.hidden_by_default` | Initial legend visibility |
| `show.legend_value`, `show.extremas`, `show.datalabels` | Live legend value, displayed min/max, data labels |
| `show.header_color_threshold` | Enable/disable threshold coloring for header |
| `color_threshold`, `annotations` | See below |
| `value_map`, `value_transform`, `attribute_points` | Safe declarative alternatives to JavaScript |

### History, statistics and aggregation

Raw history uses Home Assistant's history API; numeric attributes request attribute history. Long-term statistics use Recorder and depend on sensor/statistic availability.

```yaml
series:
  - entity: sensor.daily_energy
    statistics:
      type: change
      period: day
    type: column
```

The statistic type and period must be supported by your HA Recorder and sensor. Common types include mean, min, max, sum, state and change; periods include hour, day, week and month where supported. Do not sum cumulative meter readings as if they were consumption. Compare with HA statistics and the Energy dashboard.

`group_by.func`: raw, avg, min, max, first, last, sum, diff, delta, median. Set `duration` (default 1h) and optionally `fill: last` or `zero`; default missing buckets are null. Average is sample-weighted, not time-weighted; diff = last minus first; delta adds positive changes within each bucket. Neither is automatically a billing-grade energy total. Grouping rejects invalid durations and more than 20,000 buckets.

Duration examples: 30s, 15m, 2h, 7d, 2w, 7month, 1year. `m` means minutes. Month/year duration uses fixed average units (365.25 days/year; one twelfth per month), **not calendar month aggregation**. Span alignment uses browser local calendar boundaries; tooltip formatting uses HA timezone where available. Review DST and offsets when exact boundaries matter.

Dense raw columns can be averaged into display bins automatically. Use explicit group_by or `bar_aggregation: raw` if exact raw bar data is required.

### Safe data mappings

Convert a textual operating state into a numeric level:

```yaml
series:
  - entity: sensor.operating_mode
    name: Heating
    unit: ''
    curve: stepline
    value_map:
      rules:
        - equals: heating
          value: 6
      default: 0
```

Rules are evaluated in order; use numeric/string equals or numeric gt with a finite numeric value. Unknown/unavailable/empty states remain gaps before configured fill. value_map is for raw history, not statistics/forecast. `value_transform: negative_nonnegative` maps non-negative input to its negative and negative input to zero, preserving missing values. Do not combine this transform with invert, value_map, statistics or attribute_points.

Structured forecast attributes:

```yaml
series:
  - entity: sensor.rain_forecast
    type: area
    attribute_points:
      attribute: forecast
      time_key: time
      value_key: intensity
      time_format: date
      future_only: true
      limit: 24
```

Attributes can contain objects or timestamp/value pairs. Optional path is an array of nested keys (max 8); time_unit s for numeric seconds, default milliseconds; time_format date for date strings; future_hours, nonnegative, limit_before_sort and limit control filtering. Check the actual attribute structure in Developer Tools. No arbitrary data_generator, transform or EVAL code is executed.

## Y-axes and annotations

```yaml
yaxis:
  - id: temperature
    name: °C
    min: 15
    max: 30
  - id: power
    name: W
    opposite: true
    min: 0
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
        style: dashed
        label_position: right
  - entity: sensor.power
    yaxis_id: power
```

Axis keys: id, name, min/max, opposite, show, decimals, interval, align_to, value_labels, label_prefix, label_suffix, fixed_decimals. Bounds can be automatic (omit), numeric, soft (e.g. '~50') or relative ('|+10|'). Soft limits extend the automatic range rather than clipping data. The editor supports up to four axes. Use explicit unique IDs when assigning multiple axes.

Thresholds apply from the specified value upward; use six-digit hex colors. Thresholds take precedence over area gradients in time charts. Annotation keys include value or entity, label or label_entity, color or color_entity, label_color, style, show_label, label_position (left/center/right), label_side (above/below). An unavailable entity value cannot produce a valid line. Fixed limits can hide out-of-range reference lines. Advanced rounded forecast maximum mode is `max_mode: round_half_plus_half` (uses displayed series data); `below_axis_max: true` conditionally displays an annotation. It is not a general function evaluator.

## Appearance

```yaml
appearance:
  preset: premium
  palette: ocean
  radius: 18
  padding: 14
  gradient: true
  grid_style: dashed
  legend_align: center
  zoom_color: series
```

| Keys | Settings |
|---|---|
| preset | classic, studio, compact, minimal, premium, amoled, light |
| palette | pala, ocean, sunset, forest, mono, energy, solar, temperature |
| padding, radius | 0–32 px, 0–40 px |
| title_size, value_size | 12–36 px, 16–56 px |
| label_size, legend_size, tooltip_size | 9–20, 9–20, 10–20 px |
| background, accent, border | Colors and card border toggle |
| header_align, legend_align | left, center, right |
| legend_position | top or bottom |
| gradient, grid, grid_style | Boolean flags; solid, dashed, dotted |
| x_labels, y_labels, tooltip | Boolean visibility flags |
| zoom_style, zoom_color | slider/inside; auto/series/theme |
| animation_duration, glow | 0–1500 ms; glow 0–12 |
| summary, extrema_style | Optional displayed-data summary; classic/compact extrema labels |
| lazy_load, reduce_points | Optional off-screen lazy loading and eligible line/area render reduction |

Most style-only edits reuse history. Reduce points is render-only and limited to eligible raw line/area series; it does not change stored readings. Legacy `apex_config` has limited explicit mapping only. For new charts prefer native PalaCharts options.

**NL:** Gebruik de voorbeelden als basis, pas de entiteiten aan, en controleer eenheden en aggregatie. Maandduur is niet hetzelfde als kalendermaandstatistiek. Gebruik geen willekeurige JavaScript-functies in de YAML. De visuele editor biedt veel, maar niet alle geavanceerde YAML-opties.
