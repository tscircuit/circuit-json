import { expect, test } from "bun:test"
import { any_circuit_element } from "../src"

test("courtyard-size warnings carry body protrusion without changing old records", () => {
  const warning = any_circuit_element.parse({
    type: "pcb_component_courtyard_size_warning",
    pcb_component_id: "pcb_component_1",
    message: "D_VM_TVS body extends outside its bottom courtyard.",
    outside_area_mm2: 5.7591,
  })
  expect(warning).toMatchObject({
    type: "pcb_component_courtyard_size_warning",
    warning_type: "pcb_component_courtyard_size_warning",
    outside_area_mm2: 5.7591,
  })
  expect(
    any_circuit_element.safeParse({
      ...warning,
      outside_area_mm2: -1,
    }).success,
  ).toBe(false)
})
