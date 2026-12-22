import { expect, test } from "bun:test"
import {
  type SimulationPcbTransientChannelSimulation,
  simulation_pcb_transient_channel_simulation,
} from "../src"

const simulation: SimulationPcbTransientChannelSimulation = {
  type: "simulation_pcb_transient_channel_simulation",
  simulation_pcb_transient_channel_simulation_id: "run_1",
  bit_rate_bps: 50e6,
  allow_unrouted_traces: false,
}

test("channel simulations reject an unknown IBIS corner", () => {
  expect(
    simulation_pcb_transient_channel_simulation.safeParse({
      ...simulation,
      ibis_corner: "slow",
    }).success,
  ).toBe(false)
})
