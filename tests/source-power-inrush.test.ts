import { test, expect } from "bun:test"
import {
  any_circuit_element,
  source_net,
  source_power_inrush_warning,
} from "../src"

const net = {
  type: "source_net" as const,
  source_net_id: "in",
  name: "VIN",
  member_source_group_ids: [],
}
test("net charging limits are independent flat SI values", () => {
  expect(source_net.parse(net)).toEqual(net)
  for (const fields of [
    { nominal_voltage: 9, max_charging_current: 3 },
    { nominal_voltage: 9 },
    { max_charging_current: 0 },
  ]) {
    const rail = { ...net, ...fields }
    expect(any_circuit_element.parse(rail)).toEqual(rail)
  }
  for (const invalid of [
    { nominal_voltage: 0 },
    { max_charging_current: -1 },
    { nominal_voltage: Infinity },
    { max_charging_current: Infinity },
  ]) {
    expect(source_net.safeParse({ ...net, ...invalid }).success).toBe(false)
  }
})
test("inrush warnings preserve path references with or without a charging budget", () => {
  const paths = [
    {
      input_source_net_id: "in",
      output_source_net_id: "out",
      switch_source_component_id: "sw",
      setting_source_component_id: "r",
      capacitor_source_component_ids: ["cap"],
      capacitance: 613.1e-6,
      nominal_current_limit: 3.63,
    },
  ]
  const possible = source_power_inrush_warning.parse({
    type: "source_power_inrush_warning",
    message: "High inrush current may occur at switch-on.",
    paths,
  })
  expect(possible).toMatchObject({
    type: "source_power_inrush_warning",
    warning_type: "source_power_inrush_warning",
    paths,
  })
  expect(possible.source_power_inrush_warning_id).toStartWith(
    "source_power_inrush_warning_",
  )
  expect(any_circuit_element.parse(possible)).toEqual(possible)
  const warning = source_power_inrush_warning.parse({
    type: "source_power_inrush_warning",
    message: "Over budget",
    paths: [{ ...paths[0], nominal_voltage: 9, max_charging_current: 3 }],
  })
  expect(warning.paths[0]).toMatchObject({
    nominal_voltage: 9,
    max_charging_current: 3,
  })
  expect(any_circuit_element.parse(warning)).toEqual(warning)
  expect(warning.warning_type).toBe(warning.type)
  expect(
    source_power_inrush_warning.safeParse({ ...warning, paths: [] }).success,
  ).toBe(false)
})
