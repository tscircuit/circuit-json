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
    wiper_position: z
      .number()
      .min(0)
      .max(1)
      .describe("Normalized wiper position, from pin 1 (0) to pin 3 (1)"),
  })
  .describe("Sets a potentiometer's wiper position for simulation")

export type SimulationPotentiometerInput = z.input<
  typeof simulation_potentiometer
>

export interface SimulationPotentiometer {
  type: "simulation_potentiometer"
  simulation_potentiometer_id: string
  source_component_id: string
  wiper_position: number
}

expectTypesMatch<
  SimulationPotentiometer,
  z.infer<typeof simulation_potentiometer>
>(true)
