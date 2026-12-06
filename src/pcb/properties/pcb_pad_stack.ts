import { z } from "zod"
import { point, type InputPoint, type Point } from "src/common"
import {
  layer_ref,
  type LayerRef,
  type LayerRefInput,
} from "src/pcb/properties/layer_ref"
import {
  distance,
  type Distance,
  rotation,
  type InputRotation,
  type Rotation,
} from "src/units"
import { expectTypesMatch } from "src/utils/expect-types-match"

const positive_distance = distance.refine((value) => value > 0, {
  message: "Expected a positive distance",
})

const non_negative_distance = distance.refine((value) => value >= 0, {
  message: "Expected a non-negative distance",
})

export const pcb_pad_stack_entry_circle = z.object({
  layer: layer_ref,
  shape: z.literal("circle"),
  outer_diameter: positive_distance,
  offset_x: distance.optional(),
  offset_y: distance.optional(),
})

export const pcb_pad_stack_entry_rect = z.object({
  layer: layer_ref,
  shape: z.literal("rect"),
  width: positive_distance,
  height: positive_distance,
  rect_border_radius: non_negative_distance.optional(),
  ccw_rotation: rotation.optional(),
  offset_x: distance.optional(),
  offset_y: distance.optional(),
})

export const pcb_pad_stack_entry_pill = z.object({
  layer: layer_ref,
  shape: z.literal("pill"),
  width: positive_distance,
  height: positive_distance,
  ccw_rotation: rotation.optional(),
  offset_x: distance.optional(),
  offset_y: distance.optional(),
})

export const pcb_pad_stack_entry_polygon = z.object({
  layer: layer_ref,
  shape: z.literal("polygon"),
  points: z.array(point).min(3),
  ccw_rotation: rotation.optional(),
  offset_x: distance.optional(),
  offset_y: distance.optional(),
})

export interface PcbPadStackEntryCircle {
  layer: LayerRef
  shape: "circle"
  outer_diameter: Distance
  offset_x?: Distance
  offset_y?: Distance
}

export interface PcbPadStackEntryRect {
  layer: LayerRef
  shape: "rect"
  width: Distance
  height: Distance
  rect_border_radius?: Distance
  ccw_rotation?: Rotation
  offset_x?: Distance
  offset_y?: Distance
}

export interface PcbPadStackEntryPill {
  layer: LayerRef
  shape: "pill"
  width: Distance
  height: Distance
  ccw_rotation?: Rotation
  offset_x?: Distance
  offset_y?: Distance
}

export interface PcbPadStackEntryPolygon {
  layer: LayerRef
  shape: "polygon"
  points: Point[]
  ccw_rotation?: Rotation
  offset_x?: Distance
  offset_y?: Distance
}

export type PcbPadStackEntry =
  | PcbPadStackEntryCircle
  | PcbPadStackEntryRect
  | PcbPadStackEntryPill
  | PcbPadStackEntryPolygon

export type PcbPadStack = PcbPadStackEntry[]

type DistanceInput = string | number

export interface PcbPadStackEntryCircleInput {
  layer: LayerRefInput
  shape: "circle"
  outer_diameter: DistanceInput
  offset_x?: DistanceInput
  offset_y?: DistanceInput
}

export interface PcbPadStackEntryRectInput {
  layer: LayerRefInput
  shape: "rect"
  width: DistanceInput
  height: DistanceInput
  rect_border_radius?: DistanceInput
  ccw_rotation?: InputRotation
  offset_x?: DistanceInput
  offset_y?: DistanceInput
}

export interface PcbPadStackEntryPillInput {
  layer: LayerRefInput
  shape: "pill"
  width: DistanceInput
  height: DistanceInput
  ccw_rotation?: InputRotation
  offset_x?: DistanceInput
  offset_y?: DistanceInput
}

export interface PcbPadStackEntryPolygonInput {
  layer: LayerRefInput
  shape: "polygon"
  points: InputPoint[]
  ccw_rotation?: InputRotation
  offset_x?: DistanceInput
  offset_y?: DistanceInput
}

export type PcbPadStackEntryInput =
  | PcbPadStackEntryCircleInput
  | PcbPadStackEntryRectInput
  | PcbPadStackEntryPillInput
  | PcbPadStackEntryPolygonInput

export type PcbPadStackInput = PcbPadStackEntryInput[]

const pcb_pad_stack_entry_raw = z.discriminatedUnion("shape", [
  pcb_pad_stack_entry_circle,
  pcb_pad_stack_entry_rect,
  pcb_pad_stack_entry_pill,
  pcb_pad_stack_entry_polygon,
])

export const pcb_pad_stack_entry: z.ZodType<
  PcbPadStackEntry,
  z.ZodTypeDef,
  PcbPadStackEntryInput
> = pcb_pad_stack_entry_raw

export const pcb_pad_stack: z.ZodType<
  PcbPadStack,
  z.ZodTypeDef,
  PcbPadStackInput
> = z.array(pcb_pad_stack_entry_raw).superRefine((entries, ctx) => {
  const seenLayers = new Set<LayerRef>()
  for (let i = 0; i < entries.length; i++) {
    const layer = entries[i]!.layer
    if (seenLayers.has(layer)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [i, "layer"],
        message: `Duplicate pad_stack entry for layer "${layer}"`,
      })
    }
    seenLayers.add(layer)
  }
})

expectTypesMatch<
  PcbPadStackEntryCircle,
  z.infer<typeof pcb_pad_stack_entry_circle>
>(true)
expectTypesMatch<
  PcbPadStackEntryRect,
  z.infer<typeof pcb_pad_stack_entry_rect>
>(true)
expectTypesMatch<
  PcbPadStackEntryPill,
  z.infer<typeof pcb_pad_stack_entry_pill>
>(true)
expectTypesMatch<
  PcbPadStackEntryPolygon,
  z.infer<typeof pcb_pad_stack_entry_polygon>
>(true)
expectTypesMatch<PcbPadStack, z.infer<typeof pcb_pad_stack>>(true)
expectTypesMatch<
  PcbPadStackEntryInput,
  z.input<typeof pcb_pad_stack_entry_raw>
>(true)
