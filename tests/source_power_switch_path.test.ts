import { expect, test } from "bun:test"
import {
  any_circuit_element,
  source_power_switch_path,
  type SourcePowerSwitchPathInput,
} from "../src"

const channel = {
  type: "source_power_switch_path",
  source_component_id: "source_component_1",
  input_source_port_ids: ["source_port_1"],
  output_source_port_ids: ["source_port_2"],
} satisfies SourcePowerSwitchPathInput

test("a two-terminal switch needs no part number or assumed startup values", () => {
  const path = source_power_switch_path.parse(channel)
  expect(path.source_power_switch_path_id).toStartWith(channel.type)
  expect(path).toEqual({
    ...channel,
    source_power_switch_path_id: path.source_power_switch_path_id,
  })
  expect(any_circuit_element.parse(path)).toEqual(path)
})

test("parallel pins and independent channels sharing a supply round trip", () => {
  const first = {
    ...channel,
    source_power_switch_path_id: "source_power_switch_path_1",
    input_source_port_ids: ["source_port_1", "source_port_3"],
    output_source_port_ids: ["source_port_2", "source_port_4"],
    enable_source_port_id: "source_port_5",
    ground_source_port_id: "source_port_6",
    nominal_current_limit: 1.5,
    max_slew_rate: 250,
    subcircuit_id: "subcircuit_1",
  }
  const second = {
    ...first,
    source_power_switch_path_id: "source_power_switch_path_2",
    output_source_port_ids: ["source_port_7"],
    enable_source_port_id: "source_port_8",
  }
  expect(any_circuit_element.array().parse([first, second])).toEqual([
    first,
    second,
  ])
})

test("a channel requires distinct, nonempty port references", () => {
  for (const invalid of [
    { input_source_port_ids: [] },
    { output_source_port_ids: [] },
    { input_source_port_ids: [""] },
    { output_source_port_ids: channel.input_source_port_ids },
    { output_source_port_ids: ["source_port_2", "source_port_2"] },
    { enable_source_port_id: "source_port_2" },
    { ground_source_port_id: "source_port_1" },
  ]) {
    expect(
      source_power_switch_path.safeParse({ ...channel, ...invalid }).success,
    ).toBe(false)
  }
})

test("declared limits and slew rates must be finite and positive", () => {
  for (const field of ["nominal_current_limit", "max_slew_rate"]) {
    for (const value of [0, -1, Infinity, NaN]) {
      expect(
        source_power_switch_path.safeParse({ ...channel, [field]: value })
          .success,
      ).toBe(false)
    }
  }
})
