import { expect, test } from "bun:test"
import { pcb_stackup } from "src"

const layer = { layer_type: "dielectric", thickness: 1 } as const
const stackup = { type: "pcb_stackup", pcb_board_id: "pcb_board_1" }

test("stackup preserves dielectric samples independently of single-frequency data", () => {
  const sampled = {
    ...layer,
    dielectric_properties_by_frequency: [
      { frequency_hz: 10e9, relative_permittivity: 4, loss_tangent: 0.02 },
      { frequency_hz: 1e6, relative_permittivity: 4.3 },
      { frequency_hz: 1e8, loss_tangent: 0 },
      { frequency_hz: 1e9 },
    ],
  }
  const layers = [
    sampled,
    {
      ...sampled,
      dielectric_properties_frequency_hz: 1e9,
      relative_permittivity: 4.1,
      loss_tangent: 0.01,
    },
  ]
  expect(pcb_stackup.parse({ ...stackup, layers }).layers).toEqual(layers)
})

test("dielectric samples require a valid frequency and validate supplied properties", () => {
  for (const sample of [
    { relative_permittivity: 4 },
    { frequency_hz: 0, loss_tangent: 0.02 },
    { frequency_hz: Infinity, relative_permittivity: 4 },
    { frequency_hz: 1e9, relative_permittivity: 0 },
    { frequency_hz: 1e9, relative_permittivity: NaN },
    { frequency_hz: 1e9, loss_tangent: -1 },
    { frequency_hz: 1e9, loss_tangent: Infinity },
    { frequency_hz: 1e9, relative_permittivity: 4, loss_tangent: -1 },
    { frequency_hz: 1e9, relative_permittivity: 0, loss_tangent: 0.02 },
  ]) {
    const layers = [{ ...layer, dielectric_properties_by_frequency: [sample] }]
    expect(pcb_stackup.safeParse({ ...stackup, layers }).success).toBe(false)
  }
})
