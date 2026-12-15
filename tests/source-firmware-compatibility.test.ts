import { expect, test } from "bun:test"
import { any_circuit_element, source_port } from "../src"

test("existing decoupling metadata, population and advisory findings survive Circuit JSON parsing", () => {
  const supplyPin = source_port.parse({
    type: "source_port",
    source_port_id: "supply",
    name: "VDD",
    should_have_decoupling_capacitor: true,
  })
  expect(supplyPin.should_have_decoupling_capacitor).toBe(true)
  const capacitor = any_circuit_element.parse({
    type: "source_component",
    ftype: "simple_capacitor",
    source_component_id: "capacitor",
    name: "C1",
    capacitance: 1e-6,
    do_not_place: true,
  })
  expect(capacitor).toMatchObject({ do_not_place: true })
  const warning = any_circuit_element.parse({
    type: "source_firmware_compatibility_warning",
    rule: "required_capacitor_missing",
    source_component_ids: ["chip"],
    source_port_ids: [supplyPin.source_port_id],
    message: "U1.VDD needs a decoupling capacitor to ground",
  })
  expect(warning).toMatchObject({
    warning_type: "source_firmware_compatibility_warning",
  })
  expect(warning).not.toHaveProperty("error_type")
  expect(warning).not.toHaveProperty("is_fatal")
})
