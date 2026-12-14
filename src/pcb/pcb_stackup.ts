import { getZodPrefixedIdWithDefault } from "src/common"
import { type LayerRef, layer_ref } from "src/pcb/properties/layer_ref"
import { type Length, length } from "src/units"
import { expectTypesMatch } from "src/utils/expect-types-match"
import { z } from "zod"

const positive_length = length.pipe(z.number().finite().positive())
const nonnegative_length = length.pipe(z.number().finite().nonnegative())
const positive_number = z.number().finite().positive()
const nonnegative_number = z.number().finite().nonnegative()

const dielectric_characteristics_by_frequency = z
  .array(
    z.object({
      frequency_hz: positive_number,
      relative_permittivity: positive_number.optional(),
      loss_tangent: nonnegative_number.optional(),
    }),
  )
  .optional()

export const pcb_stackup_soldermask_layer = z.object({
  layer_type: z.literal("soldermask"),
  thickness: nonnegative_length.optional(),
  relative_permittivity: positive_number.optional(),
  dielectric_characteristics_by_frequency,
})

/** A soldermask layer in the physical board stack. */
export interface PcbSoldermaskStackupLayer {
  layer_type: "soldermask"
  /** Soldermask thickness in mm, zero for bare copper, omitted when unknown. */
  thickness?: Length
  /** Soldermask relative permittivity. */
  relative_permittivity?: number
  /** Dielectric characteristics by frequency in hertz. */
  dielectric_characteristics_by_frequency?: DielectricCharacteristic[]
}
expectTypesMatch<
  PcbSoldermaskStackupLayer,
  z.infer<typeof pcb_stackup_soldermask_layer>
>(true)

/** Optional material data at one frequency. */
export interface DielectricCharacteristic {
  frequency_hz: number
  relative_permittivity?: number
  loss_tangent?: number
}

export const pcb_stackup_copper_layer = z.object({
  layer_type: z.literal("copper"),
  layer: layer_ref,
  thickness: positive_length,
  electrical_conductivity_s_per_m: positive_number.optional(),
  rms_surface_roughness: nonnegative_length.optional(),
})

/** A copper layer in the physical board stack. */
export interface PcbCopperStackupLayer {
  layer_type: "copper"
  /** PCB copper layer, such as top, inner1 or bottom. */
  layer: LayerRef
  /** Copper thickness in mm. */
  thickness: Length
  /** Electrical conductivity in S/m, consumers may assume 5.8e7 (annealed copper) when omitted. */
  electrical_conductivity_s_per_m?: number
  /** RMS copper surface roughness in mm. */
  rms_surface_roughness?: Length
}
expectTypesMatch<
  PcbCopperStackupLayer,
  z.infer<typeof pcb_stackup_copper_layer>
>(true)

export const pcb_stackup_dielectric_layer = z.object({
  layer_type: z.literal("dielectric"),
  dielectric_type: z.enum(["core", "prepreg"]).optional(),
  material_name: z.string().optional(),
  thickness: positive_length,
  relative_permittivity: positive_number.optional(),
  loss_tangent: nonnegative_number.optional(),
  dielectric_characteristics_by_frequency,
  dielectric_properties_frequency_hz: positive_number.optional(),
})

/** An insulating layer in the physical board stack. */
export interface PcbDielectricStackupLayer {
  layer_type: "dielectric"
  /** Core or prepreg construction. */
  dielectric_type?: "core" | "prepreg"
  /** Fabricator material name, such as FR-4 or 7628. */
  material_name?: string
  /** Dielectric thickness in mm. */
  thickness: Length
  /** Dielectric relative permittivity, Dk. */
  relative_permittivity?: number
  /** Dielectric loss tangent, Df. */
  loss_tangent?: number
  /** Dielectric characteristics by frequency in hertz. */
  dielectric_characteristics_by_frequency?: DielectricCharacteristic[]
  /** Frequency in Hz at which relative_permittivity and loss_tangent were measured. */
  dielectric_properties_frequency_hz?: number
}
expectTypesMatch<
  PcbDielectricStackupLayer,
  z.infer<typeof pcb_stackup_dielectric_layer>
>(true)

export const pcb_stackup_layer = z.discriminatedUnion("layer_type", [
  pcb_stackup_soldermask_layer,
  pcb_stackup_copper_layer,
  pcb_stackup_dielectric_layer,
])

export type PcbStackupLayer =
  | PcbSoldermaskStackupLayer
  | PcbCopperStackupLayer
  | PcbDielectricStackupLayer
expectTypesMatch<PcbStackupLayer, z.infer<typeof pcb_stackup_layer>>(true)

export const pcb_stackup = z.object({
  type: z.literal("pcb_stackup"),
  pcb_stackup_id: getZodPrefixedIdWithDefault("pcb_stackup"),
  pcb_board_id: z.string(),
  subcircuit_id: z.string().optional(),
  plated_hole_copper_thickness: positive_length.optional(),
  layers: z.array(pcb_stackup_layer).min(1),
})

export type PcbStackupInput = z.input<typeof pcb_stackup>

/** Physical layer construction and material data for a PCB board. */
export interface PcbStackup {
  type: "pcb_stackup"
  pcb_stackup_id: string
  /** Board described by this stackup. */
  pcb_board_id: string
  subcircuit_id?: string
  /** Copper thickness of plated hole and via barrel walls in mm. */
  plated_hole_copper_thickness?: Length
  /** Physical layers ordered from top to bottom. */
  layers: PcbStackupLayer[]
}
expectTypesMatch<PcbStackup, z.infer<typeof pcb_stackup>>(true)
