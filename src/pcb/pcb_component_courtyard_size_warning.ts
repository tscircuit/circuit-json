import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "src/common"
import { expectTypesMatch } from "src/utils/expect-types-match"

export const pcb_component_courtyard_size_warning = z
  .object({
    type: z.literal("pcb_component_courtyard_size_warning"),
    pcb_component_courtyard_size_warning_id: getZodPrefixedIdWithDefault(
      "pcb_component_courtyard_size_warning",
    ),
    warning_type: z
      .literal("pcb_component_courtyard_size_warning")
      .default("pcb_component_courtyard_size_warning"),
    message: z.string(),
    pcb_component_id: z.string(),
    source_component_id: z.string().optional(),
    subcircuit_id: z.string().optional(),
    outside_area_mm2: z.number().finite().nonnegative(),
  })
  .describe(
    "Warning emitted when the declared physical body is not contained by the component's same-side courtyard geometry. Unknown bodies are not validated.",
  )

export type PcbComponentCourtyardSizeWarningInput = z.input<
  typeof pcb_component_courtyard_size_warning
>
type InferredPcbComponentCourtyardSizeWarning = z.infer<
  typeof pcb_component_courtyard_size_warning
>

/** A declared physical component body extends outside its same-side courtyard. */
export interface PcbComponentCourtyardSizeWarning {
  type: "pcb_component_courtyard_size_warning"
  pcb_component_courtyard_size_warning_id: string
  warning_type: "pcb_component_courtyard_size_warning"
  message: string
  pcb_component_id: string
  source_component_id?: string
  subcircuit_id?: string
  /** Physical body area outside the courtyard union, in square millimetres. */
  outside_area_mm2: number
}

expectTypesMatch<
  PcbComponentCourtyardSizeWarning,
  InferredPcbComponentCourtyardSizeWarning
>(true)
