import { expect, test } from "bun:test"
import {
  any_circuit_element,
  type SimulationPcbTransientChannelSimulation,
} from "../src"

const simulation: SimulationPcbTransientChannelSimulation = {
  type: "simulation_pcb_transient_channel_simulation",
  simulation_pcb_transient_channel_simulation_id: "run_1",
  bit_rate_bps: 50e6,
  allow_unrouted_traces: false,
}

test.each([true, false])(
  "channel simulations preserve probe_at_receiver_die %p",
  (probe_at_receiver_die) => {
    const declared = { ...simulation, probe_at_receiver_die }
    expect(any_circuit_element.parse(declared)).toStrictEqual(declared)
  },
)
