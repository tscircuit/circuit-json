import { expect, test } from "bun:test"
import {
  any_circuit_element,
  type SimulationPcbTransientChannelSimulation,
  simulation_pcb_transient_channel_simulation,
} from "../src"

const simulation: SimulationPcbTransientChannelSimulation = {
  type: "simulation_pcb_transient_channel_simulation",
  simulation_pcb_transient_channel_simulation_id: "run_1",
  bit_rate_bps: 50e6,
  allow_unrouted_traces: false,
}

test("channel simulations preserve optional aggressor controls", () => {
  expect(
    simulation_pcb_transient_channel_simulation.parse(simulation),
  ).toStrictEqual(simulation)
  const declared = {
    ...simulation,
    aggressor_pattern: "prbs15",
    aggressor_disabled: false,
  }
  expect(
    any_circuit_element.parse({ ...declared, aggressor_pattern: " prbs15 " }),
  ).toStrictEqual(declared)
  const disabled = { ...simulation, aggressor_disabled: true }
  expect(any_circuit_element.parse(disabled)).toStrictEqual(disabled)
})

test("channel simulations parse optional nearby copper distances in millimeters", () => {
  expect(any_circuit_element.parse(simulation)).not.toHaveProperty(
    "nearby_copper_inclusion_distance",
  )
  const expected = { ...simulation, nearby_copper_inclusion_distance: 0.5 }
  expect(any_circuit_element.parse(expected)).toStrictEqual(expected)
  expect(
    any_circuit_element.parse({
      ...simulation,
      nearby_copper_inclusion_distance: "500um",
    }),
  ).toStrictEqual(expected)
})

test.each([0, "0mm"])(
  "channel simulations preserve a zero nearby copper inclusion distance from %p",
  (input) => {
    expect(
      any_circuit_element.parse({
        ...simulation,
        nearby_copper_inclusion_distance: input,
      }),
    ).toHaveProperty("nearby_copper_inclusion_distance", 0)
  },
)

test.each([[-1], [Infinity], [NaN], ["-1mm"], ["1e999mm"]])(
  "channel simulations reject nearby copper distance %p",
  (nearby_copper_inclusion_distance) => {
    expect(
      simulation_pcb_transient_channel_simulation.safeParse({
        ...simulation,
        nearby_copper_inclusion_distance,
      }).success,
    ).toBe(false)
  },
)

test.each(["typical", "minimum", "maximum"] as const)(
  "channel simulations preserve the %p IBIS corner",
  (ibis_corner) => {
    const declared = { ...simulation, ibis_corner }
    expect(any_circuit_element.parse(declared)).toStrictEqual(declared)
  },
)

test("channel simulations reject an unknown IBIS corner", () => {
  expect(
    simulation_pcb_transient_channel_simulation.safeParse({
      ...simulation,
      ibis_corner: "slow",
    }).success,
  ).toBe(false)
})

test.each([true, false])(
  "channel simulations preserve probe_at_receiver_die %p",
  (probe_at_receiver_die) => {
    const declared = { ...simulation, probe_at_receiver_die }
    expect(any_circuit_element.parse(declared)).toStrictEqual(declared)
  },
)
