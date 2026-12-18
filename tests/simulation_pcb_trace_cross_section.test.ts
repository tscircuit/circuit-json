import { expect, test } from "bun:test"
import {
  any_circuit_element,
  simulation_pcb_trace_cross_section,
  type SimulationPcbTraceCrossSectionInput,
} from "../src"

const section = {
  type: "simulation_pcb_trace_cross_section",
  simulation_pcb_transient_channel_simulation_id: "simulation_1",
  pcb_trace_id: "pcb_trace_dq0",
  layer: "top",
  start: { x: -2.4, y: 0 },
  end: { x: 2.4, y: 0 },
  conductors: [
    {
      pcb_trace_id: "pcb_trace_dq1",
      x: -0.5,
      z: 1.6,
      width: 0.15,
      thickness: "35um",
    },
    {
      pcb_trace_id: "pcb_trace_dq0",
      x: 0,
      z: 1.6,
      width: 0.15,
      thickness: "35um",
    },
  ],
  reference_planes: [{ layer: "inner1", z: 1.5006 }],
  dielectric_layers: [
    {
      z: 1.5006,
      thickness: "99.4um",
      relative_permittivity: 4.1,
      material_name: "3313 RC57%",
    },
  ],
  matrices: [
    {
      frequency_hz: 1e9,
      resistance_ohms_per_meter: [
        [38.1, 2],
        [2, 38.1],
      ],
      inductance_henries_per_meter: [
        [310e-9, 40e-9],
        [40e-9, 310e-9],
      ],
      capacitance_farads_per_meter: [
        [110e-12, -8e-12],
        [-8e-12, 110e-12],
      ],
      conductance_siemens_per_meter: [
        [2.8e-3, -1e-4],
        [-1e-4, 2.8e-3],
      ],
    },
  ],
} satisfies SimulationPcbTraceCrossSectionInput

test("simulation_pcb_trace_cross_section", () => {
  const record = simulation_pcb_trace_cross_section.parse(section)
  expect(record.simulation_pcb_trace_cross_section_id).toStartWith(
    "simulation_pcb_trace_cross_section_",
  )
  expect(record.conductors[0]!.thickness).toBeCloseTo(0.035, 12)
  expect(any_circuit_element.parse(record)).toEqual(record)

  const { matrices: _, ...unsolved } = section
  expect(simulation_pcb_trace_cross_section.safeParse(unsolved).success).toBe(
    true,
  )

  for (const change of [
    { conductors: [] },
    { conductors: [section.conductors[0]] },
    {
      matrices: [
        { ...section.matrices[0], resistance_ohms_per_meter: [[38.1]] },
      ],
    },
    { dielectric_layers: [{ z: 0, thickness: 0, relative_permittivity: 4 }] },
  ])
    expect(
      simulation_pcb_trace_cross_section.safeParse({ ...section, ...change })
        .success,
    ).toBe(false)
})
