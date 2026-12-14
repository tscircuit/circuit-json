import { asset, getZodPrefixedIdWithDefault } from "src/common"
import { z } from "zod"

const nonblank = z.string().regex(/\S/)
const external_url = z
  .string()
  .url()
  .regex(/^https?:\/\//i)

const reference = z.object({
  type: z.literal("simulation_component_model_reference"),
  simulation_component_model_reference_id: getZodPrefixedIdWithDefault(
    "simulation_component_model_reference",
  ),
  source_component_id: nonblank,
  model_asset: asset,
  manufacturer: nonblank.optional(),
  manufacturer_part_number: nonblank.optional(),
  source_url: external_url.optional(),
  revision: nonblank.optional(),
  sha256: z
    .string()
    .regex(/^[a-f0-9]{64}$/i)
    .optional(),
})

const touchstone_port = z
  .object({
    source_port_id: nonblank,
    reference_source_port_id: nonblank.optional(),
  })
  .refine((port) => port.source_port_id !== port.reference_source_port_id, {
    message: "A port cannot be its own reference",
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
  .refine(
    ({ model_asset: { url, project_relative_path, mimetype } }) =>
      !/^\s*data:/i.test(url) &&
      !/\.zip$/i.test(project_relative_path) &&
      !/\.zip$/i.test(url.replace(/[?#].*$/, "")) &&
      !/^application\/(?:zip|x-zip(?:-compressed)?)$/i.test(
        mimetype.replace(/;.*/, "").trim(),
      ),
    {
      path: ["model_asset"],
      message: "Reference an external, unpacked model file",
    },
  )
  .describe("References an external simulation model for a source component")

export type SimulationComponentModelReference = z.infer<
  typeof simulation_component_model_reference
>
export type SimulationComponentModelReferenceInput = z.input<
  typeof simulation_component_model_reference
>
