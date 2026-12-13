import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "src/common"
import { expectTypesMatch } from "src/utils/expect-types-match"

export const simulation_potentiometer = z
  .object({
    type: z.literal("simulation_potentiometer"),
    simulation_potentiometer_id: getZodPrefixedIdWithDefault(
      "simulation_potentiometer",
    ),
    source_component_id: z.string().min(1),
    wiper_resistance: z
      .number()
      .finite()
      .nonnegative()
      .describe(
        "Resistance in ohms between the start of the resistive track and the wiper",
      ),
  })
  .describe("Sets a potentiometer's wiper resistance for simulation")

export type SimulationPotentiometerInput = z.input<
  typeof simulation_potentiometer
>

export interface SimulationPotentiometer {
  type: "simulation_potentiometer"
  simulation_potentiometer_id: string
  source_component_id: string
  wiper_resistance: number
}

expectTypesMatch<
  SimulationPotentiometer,
  z.infer<typeof simulation_potentiometer>
>(true)
