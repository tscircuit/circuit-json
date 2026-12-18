import { z } from "zod"
import { getZodPrefixedIdWithDefault, type Point, point } from "src/common"
import { type LayerRef, layer_ref } from "src/pcb/properties/layer_ref"
import { type Length, length } from "src/units"
import { expectTypesMatch } from "src/utils/expect-types-match"

const positive_length = length.pipe(z.number().finite().positive())
const finite_length = length.pipe(z.number().finite())
const matrix = z.array(z.array(z.number().finite()))

/** The 2D cross-section a transient channel simulation solved for one straight span of routed copper. */
export interface SimulationPcbTraceCrossSection {
  type: "simulation_pcb_trace_cross_section"
  simulation_pcb_trace_cross_section_id: string
  simulation_pcb_transient_channel_simulation_id: string
  /** The trace this span belongs to. Its conductor sits at x = 0. Heights (z) are measured from the lower face of the bottom copper. */
  pcb_trace_id: string
  layer: LayerRef
  /** Ends of the span in board coordinates. */
  start: Point
  end: Point
  conductors: SimulationPcbTraceCrossSectionConductor[]
  reference_planes: SimulationPcbTraceCrossSectionReferencePlane[]
  dielectric_layers: SimulationPcbTraceCrossSectionDielectricLayer[]
  /** Omitted when the simulation has not solved this span yet. */
  matrices?: SimulationPcbTraceCrossSectionMatrices[]
}

/** A rectangular copper conductor in a cross-section. */
export interface SimulationPcbTraceCrossSectionConductor {
  pcb_trace_id: string
  /** Centre of the conductor across the span in mm. Zero is the centre of the span's own trace. */
  x: Length
  /** Height of the conductor's lower face above the board bottom in mm. */
  z: Length
  width: Length
  thickness: Length
}

/** A solid copper plane that carries the return current. */
export interface SimulationPcbTraceCrossSectionReferencePlane {
  layer: LayerRef
  /** Height of the plane's face nearer the span's conductors, above the board bottom in mm. */
  z: Length
}

/** A dielectric slab between copper layers. */
export interface SimulationPcbTraceCrossSectionDielectricLayer {
  /** Height of the slab's lower face above the board bottom in mm. */
  z: Length
  thickness: Length
  relative_permittivity: number
  /** Material name as written in the stackup, such as "3313 RC57%". */
  material_name?: string
}

/** Per-metre resistance, inductance, conductance and capacitance at one frequency, rows and columns in conductor order. */
export interface SimulationPcbTraceCrossSectionMatrices {
  frequency_hz: number
  resistance_ohms_per_meter: number[][]
  inductance_henries_per_meter: number[][]
  capacitance_farads_per_meter: number[][]
  conductance_siemens_per_meter: number[][]
}

export const simulation_pcb_trace_cross_section = z
  .object({
    type: z.literal("simulation_pcb_trace_cross_section"),
    simulation_pcb_trace_cross_section_id: getZodPrefixedIdWithDefault(
      "simulation_pcb_trace_cross_section",
    ),
    simulation_pcb_transient_channel_simulation_id: z.string(),
    pcb_trace_id: z.string(),
    layer: layer_ref,
    start: point,
    end: point,
    conductors: z
      .array(
        z.object({
          pcb_trace_id: z.string(),
          x: finite_length,
          z: finite_length,
          width: positive_length,
          thickness: positive_length,
        }),
      )
      .min(1),
    reference_planes: z.array(
      z.object({
        layer: layer_ref,
        z: finite_length,
      }),
    ),
    dielectric_layers: z.array(
      z.object({
        z: finite_length,
        thickness: positive_length,
        relative_permittivity: z.number().finite().positive(),
        material_name: z.string().optional(),
      }),
    ),
    matrices: z
      .array(
        z.object({
          frequency_hz: z.number().finite().positive(),
          resistance_ohms_per_meter: matrix,
          inductance_henries_per_meter: matrix,
          capacitance_farads_per_meter: matrix,
          conductance_siemens_per_meter: matrix,
        }),
      )
      .optional(),
  })
  .superRefine((section, context) => {
    if (
      !section.conductors.some(
        (conductor) => conductor.pcb_trace_id === section.pcb_trace_id,
      )
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["conductors"],
        message: "Conductors must include the span's own trace",
      })
    }
    const size = section.conductors.length
    for (const [index, entry] of (section.matrices ?? []).entries()) {
      for (const field of [
        "resistance_ohms_per_meter",
        "inductance_henries_per_meter",
        "capacitance_farads_per_meter",
        "conductance_siemens_per_meter",
      ] as const) {
        if (
          entry[field].length !== size ||
          entry[field].some((row) => row.length !== size)
        ) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["matrices", index, field],
            message: "Matrix dimensions must match conductors",
          })
        }
      }
    }
  })
  .describe(
    "Stores the conductors, planes, dielectrics and per-metre line matrices of one solved trace span",
  )

export type SimulationPcbTraceCrossSectionInput = z.input<
  typeof simulation_pcb_trace_cross_section
>
expectTypesMatch<
  SimulationPcbTraceCrossSection,
  z.infer<typeof simulation_pcb_trace_cross_section>
>(true)
