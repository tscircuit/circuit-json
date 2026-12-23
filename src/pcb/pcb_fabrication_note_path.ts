import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "src/common"
import {
  layer_ref,
  visible_layer,
  type LayerRef,
} from "src/pcb/properties/layer_ref"
import { point, type Point } from "src/common"
import { length, type Length } from "src/units"
import { expectTypesMatch } from "src/utils/expect-types-match"

export const pcb_fabrication_note_path = z
  .object({
    type: z.literal("pcb_fabrication_note_path"),
    pcb_fabrication_note_path_id: getZodPrefixedIdWithDefault(
      "pcb_fabrication_note_path",
    ),
    pcb_component_id: z.string().optional(),
    pcb_panel_id: z.string().optional(),
    pcb_group_id: z.string().optional(),
    subcircuit_id: z.string().optional(),
    layer: layer_ref,
    route: z.array(point),
    stroke_width: length,
    color: z.string().optional(),
    is_filled: z.boolean().optional(),
    has_stroke: z.boolean().optional(),
  })
  .describe(
    "Defines a fabrication path on the PCB for fabricators or assemblers",
  )

export type PcbFabricationNotePathInput = z.input<
  typeof pcb_fabrication_note_path
>
type InferredPcbFabricationNotePath = z.infer<typeof pcb_fabrication_note_path>

/**
 * Defines a fabrication path on the PCB for fabricators or assemblers
 */
export interface PcbFabricationNotePath {
  type: "pcb_fabrication_note_path"
  pcb_fabrication_note_path_id: string
  /** Omitted for board/panel-level annotations, matching standalone silkscreen ownership. */
  pcb_component_id?: string
  pcb_panel_id?: string
  pcb_group_id?: string
  subcircuit_id?: string
  layer: LayerRef
  route: Point[]
  stroke_width: Length
  color?: string
  /** Fill the route as a closed polygon using color. Defaults to false. */
  is_filled?: boolean
  /** Draw the outline using stroke_width and color. Defaults to true. */
  has_stroke?: boolean
}

/**
 * @deprecated use PcbFabricationNotePath
 */
export type PCBFabricationNotePath = PcbFabricationNotePath

expectTypesMatch<PcbFabricationNotePath, InferredPcbFabricationNotePath>(true)
