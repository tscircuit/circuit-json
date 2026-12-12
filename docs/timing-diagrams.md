# Timing diagrams

A `timing_diagram` describes an authored sequence such as a power-up ramp or a bus transaction. Each diagram has its own ID and time origin. All its signals and intervals share one linear time axis. The [power-up example](timing-diagram-example.json) contains an enable edge, an output ramp, and a power-good edge. Its timings are illustrative.

| Field | Meaning |
| --- | --- |
| `timing_diagram_id` | Identifies the figure in Circuit JSON. The parser generates an ID if the author omits it. |
| `title` | Optional display title. |
| `duration_ms` | Positive duration measured from zero. All canonical times are finite numbers in milliseconds. The parser also accepts time strings such as `"50ns"`. |
| `signals` | One or more named signals in display order, each with a `kind` and a `points` array. Names are unique within the diagram. |
| `intervals` | Optional labeled spans, each given by `label`, `start_ms`, and `end_ms`. Spans may overlap. Both endpoints are on the time axis and the end must follow the start. |

The first point of each signal is at zero. Subsequent points have strictly increasing times, up to and including the duration. Each point contains `time_ms` and `value`. The last value holds through the end of the diagram.

| Signal kind | Values and interpolation |
| --- | --- |
| `digital` | `0`, `1`, `"x"` (unknown), or `"z"` (high impedance). The new state takes effect at the point and holds until the next transition. |
| `bus` | Nonempty text such as `"IDLE"` or `"0xA5"`. Each value holds until the next transition. Text is an opaque label. |
| `analog` | Finite numeric samples with linear interpolation. Optional `unit` labels the values. Optional `value_range: [min, max]` fixes the displayed scale and must contain all samples. Otherwise use the sample extrema, centering a constant signal vertically. |

The record carries values, transitions and times. A consumer chooses geometry, tick spacing, and styles for its output. Measured simulator traces can continue to use `simulation_signal_waveform_result`.
