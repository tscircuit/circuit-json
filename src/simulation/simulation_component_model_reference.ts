import { asset, getZodPrefixedIdWithDefault } from "src/common"
import { z } from "zod"

const nonblank = z.string().trim().min(1)

const reference = z.object({
  type: z.literal("simulation_component_model_reference"),
  simulation_component_model_reference_id: getZodPrefixedIdWithDefault(
    "simulation_component_model_reference",
  ),
  source_component_id: nonblank,
  model_asset: asset,
  manufacturer: nonblank.optional(),
  manufacturer_part_number: nonblank.optional(),
  source_url: z.string().url().optional(),
  revision: nonblank.optional(),
  sha256: z.string().length(64).optional(),
})

const touchstone_port = z.object({
  source_port_id: nonblank,
  reference_source_port_id: nonblank.optional(),
})

export const simulation_component_model_reference = z
  .discriminatedUnion("format", [
    reference.extend({
      format: z.literal("spice"),
      subcircuit_name: nonblank.optional(),
    }),
    reference.extend({
      format: z.literal("ibis"),
      ibis_component_name: nonblank.optional(),
    }),
    reference.extend({
      format: z.literal("touchstone"),
      ports: z
        .array(touchstone_port)
        .min(1)
        .optional()
        .describe("Physical source ports in file order, starting with port 1"),
    }),
  ])
  .describe("References an external simulation model for a source component")

export type SimulationComponentModelReference = z.infer<
  typeof simulation_component_model_reference
>
export type SimulationComponentModelReferenceInput = z.input<
  typeof simulation_component_model_reference
>
