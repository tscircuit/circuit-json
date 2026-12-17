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

test.each(["typical", "minimum", "maximum"] as const)(
  "channel simulations preserve the %p IBIS corner",
  (ibis_corner) => {
    const declared = { ...simulation, ibis_corner }
    expect(any_circuit_element.parse(declared)).toStrictEqual(declared)
  },
)
