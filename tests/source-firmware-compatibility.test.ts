import { expect, test } from "bun:test"
import { any_circuit_element, source_port } from "../src"

test("MSPM0 reference and TPS63031 control requirements survive Circuit JSON parsing", () => {
  const reference = source_port.parse({
    type: "source_port",
    source_port_id: "source_port_vref",
    name: "VREF+",
    requires_decoupling_capacitor: true,
    decoupling_ground_pin: "VSS",
    min_decoupling_capacitance: "0.7uF",
    max_decoupling_capacitance: "1.2uF",
  })
  expect(reference.min_decoupling_capacitance).toBeCloseTo(0.7e-6, 12)
  expect(reference.max_decoupling_capacitance).toBeCloseTo(1.2e-6, 12)
  const control = source_port.parse({
    type: "source_port",
    source_port_id: "source_port_enable",
    name: "EN",
    is_software_control: true,
    firmware_control_mode: "firmware_controlled",
    controlled_power_pins: ["VOUT"],
  })
  expect(any_circuit_element.parse(control)).toEqual(control)
  expect(
    source_port.safeParse({ ...control, firmware_control_mode: "automatic" })
      .success,
  ).toBe(false)
  expect(
    source_port.safeParse({ ...reference, min_decoupling_capacitance: 0 })
      .success,
  ).toBe(false)
  const warning = any_circuit_element.parse({
    type: "source_firmware_compatibility_warning",
    message: "U1.VREF+ requires a reference capacitor",
    rule: "required_capacitor_missing",
    source_component_ids: ["source_component_mcu"],
    source_port_ids: [reference.source_port_id],
  })
  expect(warning).toMatchObject({
    warning_type: "source_firmware_compatibility_warning",
    rule: "required_capacitor_missing",
  })
  expect(warning).not.toHaveProperty("error_type")
  expect(warning).not.toHaveProperty("is_fatal")
})
