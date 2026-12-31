import { z } from "zod"
import { distance, type Distance, rotation, type Rotation } from "src/units"
import { layer_ref, type LayerRef } from "src/pcb/properties/layer_ref"
import {
  getZodPrefixedIdWithDefault,
  polygon_shape,
  type Point,
  type PolygonShape,
} from "src/common"
import { expectTypesMatch } from "src/utils/expect-types-match"

const pcb_solder_paste_circle = z.object({
  type: z.literal("pcb_solder_paste"),
  shape: z.literal("circle"),
  pcb_solder_paste_id: getZodPrefixedIdWithDefault("pcb_solder_paste"),
  pcb_group_id: z.string().optional(),
  subcircuit_id: z.string().optional(),
  x: distance,
  y: distance,
  radius: z.number(),
  layer: layer_ref,
  pcb_component_id: z.string().optional(),
  pcb_smtpad_id: z.string().optional(),
})

const pcb_solder_paste_rect = z.object({
  type: z.literal("pcb_solder_paste"),
  shape: z.literal("rect"),
  pcb_solder_paste_id: getZodPrefixedIdWithDefault("pcb_solder_paste"),
  pcb_group_id: z.string().optional(),
  subcircuit_id: z.string().optional(),
  x: distance,
  y: distance,
  width: z.number(),
  height: z.number(),
  corner_radius: z.number().optional(),
  layer: layer_ref,
  pcb_component_id: z.string().optional(),
  pcb_smtpad_id: z.string().optional(),
})
const pcb_solder_paste_pill = z.object({
  type: z.literal("pcb_solder_paste"),
  shape: z.literal("pill"),
  pcb_solder_paste_id: getZodPrefixedIdWithDefault("pcb_solder_paste"),
  pcb_group_id: z.string().optional(),
  subcircuit_id: z.string().optional(),
  x: distance,
  y: distance,
  width: z.number(),
  height: z.number(),
  radius: z.number(),
  layer: layer_ref,
  pcb_component_id: z.string().optional(),
  pcb_smtpad_id: z.string().optional(),
})
const pcb_solder_paste_rotated_rect = z.object({
  type: z.literal("pcb_solder_paste"),
  shape: z.literal("rotated_rect"),
  pcb_solder_paste_id: getZodPrefixedIdWithDefault("pcb_solder_paste"),
  pcb_group_id: z.string().optional(),
  subcircuit_id: z.string().optional(),
  x: distance,
  y: distance,
  width: z.number(),
  height: z.number(),
  corner_radius: z.number().optional(),
  ccw_rotation: rotation.pipe(z.number().finite()),
  layer: layer_ref,
  pcb_component_id: z.string().optional(),
  pcb_smtpad_id: z.string().optional(),
})

const pcb_solder_paste_rotated_pill = z.object({
  type: z.literal("pcb_solder_paste"),
  shape: z.literal("rotated_pill"),
  pcb_solder_paste_id: getZodPrefixedIdWithDefault("pcb_solder_paste"),
  pcb_group_id: z.string().optional(),
  subcircuit_id: z.string().optional(),
  x: distance,
  y: distance,
  width: z.number(),
  height: z.number(),
  radius: z.number(),
  ccw_rotation: rotation,
  layer: layer_ref,
  pcb_component_id: z.string().optional(),
  pcb_smtpad_id: z.string().optional(),
})

const pcb_solder_paste_oval = z.object({
  type: z.literal("pcb_solder_paste"),
  shape: z.literal("oval"),
  pcb_solder_paste_id: getZodPrefixedIdWithDefault("pcb_solder_paste"),
  pcb_group_id: z.string().optional(),
  subcircuit_id: z.string().optional(),
  x: distance,
  y: distance,
  width: z.number(),
  height: z.number(),
  layer: layer_ref,
  pcb_component_id: z.string().optional(),
  pcb_smtpad_id: z.string().optional(),
})

const pcb_solder_paste_polygon = polygon_shape.extend({
  type: z.literal("pcb_solder_paste"),
  pcb_solder_paste_id: getZodPrefixedIdWithDefault("pcb_solder_paste"),
  pcb_group_id: z.string().optional(),
  subcircuit_id: z.string().optional(),
  holes: z.array(polygon_shape.shape.points).optional(),
  layer: layer_ref,
  pcb_component_id: z.string().optional(),
  pcb_smtpad_id: z.string().optional(),
})

export const pcb_solder_paste = z
  .union([
    pcb_solder_paste_circle,
    pcb_solder_paste_rect,
    pcb_solder_paste_pill,
    pcb_solder_paste_rotated_rect,
    pcb_solder_paste_rotated_pill,
    pcb_solder_paste_oval,
    pcb_solder_paste_polygon,
  ])
  .describe("Defines solderpaste on the PCB")

export type PCBSolderPasteInput = z.input<typeof pcb_solder_paste>
type InferredPcbSolderPasteCircle = z.infer<typeof pcb_solder_paste_circle>
type InferredPcbSolderPasteRect = z.infer<typeof pcb_solder_paste_rect>
type InferredPcbSolderPastePill = z.infer<typeof pcb_solder_paste_pill>
type InferredPcbSolderPasteRotatedRect = z.infer<
  typeof pcb_solder_paste_rotated_rect
>
type InferredPcbSolderPasteRotatedPill = z.infer<
  typeof pcb_solder_paste_rotated_pill
>
type InferredPcbSolderPastePolygon = z.infer<typeof pcb_solder_paste_polygon>
type InferredPcbSolderPasteOval = z.infer<typeof pcb_solder_paste_oval>

/**
 * Defines solderpaste on the PCB
 */
export interface PcbSolderPasteCircle {
  type: "pcb_solder_paste"
  shape: "circle"
  pcb_solder_paste_id: string
  pcb_group_id?: string
  subcircuit_id?: string
  x: Distance
  y: Distance
  radius: number
  layer: LayerRef
  pcb_component_id?: string
  pcb_smtpad_id?: string
}

/**
 * Defines solderpaste on the PCB
 */
export interface PcbSolderPasteRect {
  type: "pcb_solder_paste"
  shape: "rect"
  pcb_solder_paste_id: string
  pcb_group_id?: string
  subcircuit_id?: string
  x: Distance
  y: Distance
  width: number
  height: number
  /** Radius of the rounded corners, so paste can follow a rounded pad. */
  corner_radius?: number
  layer: LayerRef
  pcb_component_id?: string
  pcb_smtpad_id?: string
}
/**
 * Defines solderpaste on the PCB
 */
export interface PcbSolderPastePill {
  type: "pcb_solder_paste"
  shape: "pill"
  pcb_solder_paste_id: string
  pcb_group_id?: string
  subcircuit_id?: string
  x: Distance
  y: Distance
  width: number
  height: number
  radius: number
  layer: LayerRef
  pcb_component_id?: string
  pcb_smtpad_id?: string
}
/**
 * Defines solderpaste on the PCB
 */
export interface PcbSolderPasteRotatedRect {
  type: "pcb_solder_paste"
  shape: "rotated_rect"
  pcb_solder_paste_id: string
  pcb_group_id?: string
  subcircuit_id?: string
  x: Distance
  y: Distance
  width: number
  height: number
  /** Radius of the rounded corners, so paste can follow a rounded pad. */
  corner_radius?: number
  ccw_rotation: Rotation
  layer: LayerRef
  pcb_component_id?: string
  pcb_smtpad_id?: string
}
/**
 * Defines solderpaste on the PCB
 */
export interface PcbSolderPasteRotatedPill {
  type: "pcb_solder_paste"
  shape: "rotated_pill"
  pcb_solder_paste_id: string
  pcb_group_id?: string
  subcircuit_id?: string
  x: Distance
  y: Distance
  width: number
  height: number
  radius: number
  ccw_rotation: Rotation
  layer: LayerRef
  pcb_component_id?: string
  pcb_smtpad_id?: string
}
/**
 * Defines solderpaste on the PCB
 */
export interface PcbSolderPasteOval {
  type: "pcb_solder_paste"
  shape: "oval"
  pcb_solder_paste_id: string
  pcb_group_id?: string
  subcircuit_id?: string
  x: Distance
  y: Distance
  width: number
  height: number
  layer: LayerRef
  pcb_component_id?: string
  pcb_smtpad_id?: string
}

/**
 * A closed solder-paste contour in board-world mm: +X right, +Y up,
 * right-handed with +Z above the board. Points include placement translation;
 * top/bottom identifies the PCB layer, not the Y direction.
 */
export interface PcbSolderPastePolygon extends PolygonShape {
  type: "pcb_solder_paste"
  pcb_solder_paste_id: string
  pcb_group_id?: string
  subcircuit_id?: string
  /** Closed inner contours remove paste from this aperture. */
  holes?: Point[][]
  layer: LayerRef
  pcb_component_id?: string
  pcb_smtpad_id?: string
}

export type PcbSolderPaste =
  | PcbSolderPasteCircle
  | PcbSolderPasteRect
  | PcbSolderPastePill
  | PcbSolderPasteRotatedRect
  | PcbSolderPasteRotatedPill
  | PcbSolderPasteOval
  | PcbSolderPastePolygon

expectTypesMatch<PcbSolderPasteCircle, InferredPcbSolderPasteCircle>(true)
expectTypesMatch<PcbSolderPasteRect, InferredPcbSolderPasteRect>(true)
expectTypesMatch<PcbSolderPastePill, InferredPcbSolderPastePill>(true)
expectTypesMatch<PcbSolderPasteRotatedRect, InferredPcbSolderPasteRotatedRect>(
  true,
)
expectTypesMatch<PcbSolderPasteRotatedPill, InferredPcbSolderPasteRotatedPill>(
  true,
)
expectTypesMatch<PcbSolderPasteOval, InferredPcbSolderPasteOval>(true)

expectTypesMatch<PcbSolderPastePolygon, InferredPcbSolderPastePolygon>(true)
