import { expect, test } from "bun:test"
import {
  any_circuit_element,
  pcb_stackup_dielectric_layer,
  type PcbStackup,
} from "src"

test("stackup preserves separate sources for individual material values", () => {
  const fabrication = {
    source_type: "fabricator_document",
    reference: "Build drawing A, table 2",
  } as const
  const stackup: PcbStackup = {
    type: "pcb_stackup",
    pcb_stackup_id: "pcb_stackup_1",
    pcb_board_id: "pcb_board_1",
    plated_hole_copper_thickness: 0.018,
    property_provenance: { plated_hole_copper_thickness: fabrication },
    layers: [
      {
        layer_type: "soldermask",
        thickness: 0.02,
        property_provenance: { thickness: fabrication },
      },
      {
        layer_type: "copper",
        layer: "top",
        thickness: 0.035,
        property_provenance: { thickness: fabrication },
      },
      {
        layer_type: "dielectric",
        thickness: 1,
        relative_permittivity: 4,
        loss_tangent: 0.02,
        electrical_conductivity_s_per_m: 1e-12,
        property_provenance: {
          relative_permittivity: {
            source_type: "manufacturer_document",
            reference: "Laminate datasheet, p. 3",
          },
          loss_tangent: {
            source_type: "measurement",
            reference: "Coupon report 7",
          },
          electrical_conductivity_s_per_m: {
            source_type: "derivation",
            reference: "Reciprocal of volume resistivity in coupon report 8",
          },
        },
      },
    ],
  }
  expect(
    any_circuit_element.parse(JSON.parse(JSON.stringify(stackup))),
  ).toEqual(stackup)
})

test("dielectric conductivity distinguishes explicit zero from unknown", () => {
  const layer = {
    layer_type: "dielectric" as const,
    thickness: 1,
    relative_permittivity: 4,
    loss_tangent: 0.02,
    dielectric_properties_frequency_hz: 1e9,
  }
  expect(pcb_stackup_dielectric_layer.parse(layer)).toEqual(layer)
  const explicit = { ...layer, electrical_conductivity_s_per_m: 0 }
  expect(pcb_stackup_dielectric_layer.parse(explicit)).toEqual(explicit)
})

test("dielectric provenance requires a valid property, source type and citation", () => {
  for (const property_provenance of [
    { thickness: { source_type: "measurement", reference: " " } },
    { thickness: { source_type: "guess", reference: "unknown" } },
    { thickness: { source_type: "derivation" } },
    {
      rms_surface_roughness: {
        source_type: "measurement",
        reference: "Report 2",
      },
    },
  ]) {
    expect(
      pcb_stackup_dielectric_layer.safeParse({
        layer_type: "dielectric",
        thickness: 1,
        property_provenance,
      }).success,
    ).toBe(false)
  }
})
