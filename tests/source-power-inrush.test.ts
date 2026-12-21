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
test("startup data uses finite SI values, including zero headroom", () => {
  expect(source_net.parse(net)).toEqual(net)
  const startup = {
    voltage: 9,
    available_current: 0,
    max_slew_rate: 500,
    min_precharge_resistance: 15,
  }
  expect(source_net.parse({ ...net, startup }).startup).toEqual(startup)
  for (const invalid of [
    { voltage: 0 },
    { available_current: -1 },
    { max_slew_rate: Infinity },
    { min_precharge_resistance: 0 },
  ]) {
    expect(
      source_net.safeParse({ ...net, startup: { ...startup, ...invalid } })
        .success,
    ).toBe(false)
  }
})
test("inrush hints and warnings round trip separately with path references", () => {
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
  const hint = any_circuit_element.parse({
    type: "source_power_inrush_hint",
    message: "Check the budget",
    paths,
  })
  expect(hint).not.toHaveProperty("warning_type")
  expect(hint).toMatchObject({ type: "source_power_inrush_hint", paths })
  const warning = source_power_inrush_warning.parse({
    type: "source_power_inrush_warning",
    message: "Over budget",
    paths,
  })
  expect(any_circuit_element.parse(warning)).toEqual(warning)
  expect(warning.warning_type).toBe(warning.type)
  expect(
    source_power_inrush_warning.safeParse({ ...warning, paths: [] }).success,
  ).toBe(false)
})
