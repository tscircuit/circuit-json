import { asset, getZodPrefixedIdWithDefault } from "src/common"
import { z } from "zod"

export const simulation_component_model_reference = z.object({
  type: z.literal("simulation_component_model_reference"),
  simulation_component_model_reference_id: getZodPrefixedIdWithDefault(
    "simulation_component_model_reference",
  ),
  source_component_id: z.string(),
  format: z.enum(["spice", "ibis", "touchstone"]),
  model_asset: asset,
  manufacturer: z.string().optional(),
  manufacturer_part_number: z.string().optional(),
  source_url: z.string().optional(),
  revision: z.string().optional(),
  sha256: z.string().optional(),
  subcircuit_name: z.string().optional(),
  ibis_component_name: z.string().optional(),
  ports: z
    .array(
      z.object({
        source_port_id: z.string(),
        reference_source_port_id: z.string().optional(),
      }),
    )
    .optional(),
})

export type SimulationComponentModelReference = z.infer<
  typeof simulation_component_model_reference
>
export type SimulationComponentModelReferenceInput = z.input<
  typeof simulation_component_model_reference
>
