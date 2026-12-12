import { expect, test } from "bun:test"
import {
  any_circuit_element,
  cad_cable,
  cad_cable_branch,
  cad_cable_wire,
  drawing_balloon,
} from "../src"

const path = [
  { x: 0, y: 0, z: 0 },
  { x: 40, y: 0, z: 0 },
  { x: 100, y: 12, z: 0 },
]
const cable = {
  type: "cad_cable" as const,
  cad_cable_id: "cad_cable_1",
  name: "SENSOR_SPLIT",
  from_source_component_id: "connector_1",
  from_connector_name: "P1",
  from_connector_cableprinter_string: "jst_sh_pins6",
}
const branch = {
  type: "cad_cable_branch" as const,
  cad_cable_branch_id: "cad_cable_branch_1",
  cad_cable_id: "cad_cable_1",
  to_source_component_id: "connector_2",
  to_connector_cableprinter_string: "jst_ph_pins3",
  path,
}
const twoEnded = {
  type: "cad_cable" as const,
  cad_cable_id: "cad_cable_2",
  name: "MOTOR_CABLE",
  from_source_component_id: "connector_1",
  to_source_component_id: "connector_2",
  cableprinter_string: "jst_ph_pins6",
  path,
}

test("a branched cable fans one connector out to branch records", () => {
  expect(
    any_circuit_element.parse({
      ...cable,
      breakout_distance: "40mm",
      breakout_distance_tolerance: 5,
    }),
  ).toEqual({ ...cable, breakout_distance: 40, breakout_distance_tolerance: 5 })
  expect(
    any_circuit_element.parse({
      ...branch,
      to_connector_name: " P2 ",
      nominal_length: "100mm",
      length_tolerance: 5,
    }),
  ).toEqual({
    ...branch,
    to_connector_name: "P2",
    nominal_length: 100,
    length_tolerance: 5,
  })
  const wire = {
    type: "cad_cable_wire" as const,
    cad_cable_wire_id: "cad_cable_wire_1",
    cad_cable_id: "cad_cable_1",
    cad_cable_branch_id: "cad_cable_branch_1",
    from_pin_number: 1,
    to_pin_number: 3,
  }
  expect(cad_cable_wire.parse(wire)).toEqual(wire)
  const balloon = {
    type: "drawing_balloon" as const,
    drawing_balloon_id: "drawing_balloon_1",
    drawing_wiring_harness_view_id: "drawing_wiring_harness_view_1",
    texts: ["2", "3"],
    harness_target: "to_connector" as const,
    cad_cable_branch_id: "cad_cable_branch_1",
    anchor_position: { x: 100, y: 60 },
    anchor_alignment: "top_left" as const,
  }
  expect(drawing_balloon.parse(balloon)).toEqual(balloon)

  // A far end belongs either to the cable or to its branches, never both.
  for (const invalid of [
    { to_source_component_id: "connector_2" },
    { cableprinter_string: "jst_sh_pins6" },
    { path },
    { nominal_length: 100 },
    { to_connector_name: "P2" },
    { breakout_distance: 0 },
    { breakout_distance_tolerance: 5 },
    { from_connector_cableprinter_string: "" },
  ])
    expect(cad_cable.safeParse({ ...cable, ...invalid }).success).toBe(false)
  expect(cad_cable.parse(twoEnded)).toEqual(twoEnded)
  for (const invalid of [
    { to_source_component_id: undefined },
    { cableprinter_string: undefined },
    { path: undefined },
    { breakout_distance: 40 },
  ])
    expect(cad_cable.safeParse({ ...twoEnded, ...invalid }).success).toBe(false)
  for (const invalid of [
    { length_tolerance: 5 },
    { nominal_length: 0 },
    { to_connector_cableprinter_string: "" },
    { path: [path[0]] },
    { to_source_component_id: undefined },
  ])
    expect(cad_cable_branch.safeParse({ ...branch, ...invalid }).success).toBe(
      false,
    )
})
