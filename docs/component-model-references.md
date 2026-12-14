# External component models

Add one `simulation_component_model_reference` per candidate file. The
`source_component_id` points to the existing source component. Components
can have zero or more references. List order does not select a model.

| `format` | Optional file details |
| --- | --- |
| `spice` | `subcircuit_name` selects a .SUBCKT in a library |
| `ibis` | `ibis_component_name` selects a [Component] section |
| `touchstone` | `ports` lists signal and optional reference terminals in file order |

For example, this fictional two-port S-parameter file uses a shared return.

```json
{
  "type": "simulation_component_model_reference",
  "source_component_id": "source_component_1",
  "format": "touchstone",
  "model_asset": {
    "project_relative_path": "models/filter.s2p",
    "url": "https://example.org/models/filter.s2p",
    "mimetype": "application/octet-stream"
  },
  "manufacturer": "Example",
  "manufacturer_part_number": "EX-2",
  "source_url": "https://example.org/filter",
  "revision": "B",
  "ports": [
    { "source_port_id": "out", "reference_source_port_id": "gnd" },
    { "source_port_id": "in", "reference_source_port_id": "gnd" }
  ]
}
```

Use the standard `asset` fields to reference the unpacked model file directly.
ZIP archives and inline data URLs are unsupported. Use `source_url` for the
original HTTP(S) publication page. Include the file's 64-digit hexadecimal
`sha256` when available. Record only known provenance and respect the
publisher's license. Keep proprietary file contents outside Circuit JSON.

The first array entry binds Touchstone port 1. Omit the array if the mapping
is unknown. An omitted reference terminal implies no particular ground.
Consumers must verify the component, port IDs, file port count, parameter
type, frequency range and reference impedances before simulation.

Parsing a reference neither downloads the file nor creates an executable
model. Continue using `simulation_spice_subcircuit` for inline source with
pin bindings and `simulation_ibis_model` for resolved IBIS pin bindings.
