import { z } from "zod"
import { point3, type Point3 } from "../common"
import { length } from "../units"
import { expectTypesMatch } from "../utils/expect-types-match"

const connectorPin1Position = point3
  .refine(
    (point) => [point.x, point.y, point.z].every(Number.isFinite),
    "Connector pin 1 positions must be finite",
  )
  .describe(
    "Resolved pin 1 position at the connector mating face, in right-handed circuit world, millimeters: +X right, +Y top, +Z above. An absolute point, not a direction. Computed by the circuit producer from endpoint geometry. Together with the endpoint path tangent, fixes connector roll and identifies its pin 1 side; renderers must not infer it from footprints.",
  )

/** A cable route: wire exit to wire exit, in circuit-world XYZ. */
export const cad_cable_path = z
  .array(point3)
  .min(2)
  .refine(
    (path) =>
      path.every(
        (point, i) =>
          [point.x, point.y, point.z].every(Number.isFinite) &&
          (i === 0 ||
            Math.hypot(
              point.x - path[i - 1]!.x,
              point.y - path[i - 1]!.y,
              point.z - path[i - 1]!.z,
            ) > 1e-8),
      ),
    "Cable paths require finite, distinct consecutive points",
  )

export const cad_cable = z
  .object({
    type: z.literal("cad_cable"),
    cad_cable_id: z.string(),
    name: z.string().min(1),
    from_source_component_id: z.string(),
    to_source_component_id: z
      .string()
      .optional()
      .describe(
        "What the far end plugs into. Stated for a two-ended cable; a branched cable states it per cad_cable_branch.",
      ),
    from_connector_pin1_position: connectorPin1Position.optional(),
    to_connector_pin1_position: connectorPin1Position.optional(),
    cableprinter_string: z
      .string()
      .min(1)
      .optional()
      .describe(
        'Physical definition of a two-ended cable, e.g. "usb_c" or "jst_ph_pins6". Independent of the route. Absent on a branched cable.',
      ),
    from_connector_cableprinter_string: z
      .string()
      .min(1)
      .optional()
      .describe(
        'Makes this a branched cable: the cableprinter connector definition of its own from connector, e.g. "jst_sh_pins6". The far ends are cad_cable_branch records, each with its own connector, length and path.',
      ),
    breakout_distance: length
      .pipe(z.number().finite().positive())
      .optional()
      .describe(
        "Branched cables only. Manufactured length in millimeters from the from connector's wire exit to the breakout: the end of whatever holds the trunk together, where the legs separate. Omitted when the legs separate at the connector.",
      ),
    breakout_distance_tolerance: length
      .pipe(z.number().finite().nonnegative())
      .optional()
      .describe(
        "Symmetric plus/minus tolerance on breakout_distance, in millimeters.",
      ),
    nominal_length: length
      .pipe(z.number().finite().positive())
      .optional()
      .describe(
        "Manufactured length in millimeters between the two connector wire exits. A build specification, independent of the routed path and its slack.",
      ),
    length_tolerance: length
      .pipe(z.number().finite().nonnegative())
      .optional()
      .describe(
        "Symmetric plus/minus tolerance on nominal_length, in millimeters.",
      ),
    from_connector_name: z
      .string()
      .trim()
      .min(1)
      .optional()
      .describe(
        'Designator of the cable\'s own connector at the from end, e.g. "H1".',
      ),
    to_connector_name: z.string().trim().min(1).optional(),
    path: cad_cable_path
      .optional()
      .describe(
        "Resolved cable centerline points of a two-ended cable in right-handed circuit world, millimeters: +X right, +Y top, +Z above. First/last samples are connector wire exits; their tangents point into/out of the cable. Includes routing/slack; renderers must not recompute the path. A branched cable states one path per cad_cable_branch.",
      ),
  })
  .refine(
    (cable) =>
      cable.length_tolerance === undefined ||
      cable.nominal_length !== undefined,
    {
      message: "length_tolerance requires nominal_length",
      path: ["length_tolerance"],
    },
  )
  .superRefine((cable, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: z.ZodIssueCode.custom, message, path: [path] })
    if (cable.from_connector_cableprinter_string === undefined) {
      // Two-ended: the cable itself carries its far end, definition and route.
      for (const key of [
        "to_source_component_id",
        "cableprinter_string",
        "path",
      ] as const)
        if (cable[key] === undefined)
          issue(key, `A two-ended cable requires ${key}`)
      if (cable.breakout_distance !== undefined)
        issue("breakout_distance", "Only a branched cable has a breakout")
    } else {
      // Branched: everything about a far end belongs to its cad_cable_branch.
      for (const key of [
        "to_source_component_id",
        "to_connector_pin1_position",
        "to_connector_name",
        "cableprinter_string",
        "nominal_length",
        "path",
      ] as const)
        if (cable[key] !== undefined)
          issue(key, `A branched cable states ${key} per cad_cable_branch`)
    }
    if (
      cable.breakout_distance_tolerance !== undefined &&
      cable.breakout_distance === undefined
    )
      issue(
        "breakout_distance_tolerance",
        "breakout_distance_tolerance requires breakout_distance",
      )
  })
  .describe(
    "A physical assembly cable with a resolved 3D route. Several cables are independent cad_cable records, each with its own endpoints, definition and path. A cable is either two-ended, carrying its far end itself, or branched: one from connector whose wires fan out to the connectors of two or more cad_cable_branch records. Electrical pin mapping is carried by cad_cable_wire records, never implied by the cable definition.",
  )

export type CadCableInput = z.input<typeof cad_cable>
type InferredCadCable = z.infer<typeof cad_cable>

/** Resolved cable geometry in circuit-world XYZ, mm, +Z up. Path samples are
 * points; first and last are wire exits. Optional pin 1 positions are absolute
 * points at the connector mating faces, resolved by the circuit producer.
 * Their transverse offsets from the endpoint centerlines fix connector roll.
 * Omitted positions preserve legacy parallel-transport orientation.
 * Rendering consumes this path without rerouting or adding sag.
 */
export interface CadCable {
  type: "cad_cable"
  cad_cable_id: string
  name: string
  from_source_component_id: string
  /** Two-ended cables only; a branched cable states it per branch. */
  to_source_component_id?: string
  from_connector_pin1_position?: Point3
  to_connector_pin1_position?: Point3
  /** Two-ended cables only. */
  cableprinter_string?: string
  /** Present on a branched cable: its own from connector, e.g. "jst_sh_pins6". */
  from_connector_cableprinter_string?: string
  /** Branched cables: from connector wire exit to where the legs separate, mm. */
  breakout_distance?: number
  /** Symmetric plus/minus tolerance on breakout_distance, mm. */
  breakout_distance_tolerance?: number
  /** Manufactured length between the connector wire exits, mm. Not the path length. */
  nominal_length?: number
  /** Symmetric plus/minus tolerance on nominal_length, mm. Requires nominal_length. */
  length_tolerance?: number
  /** Designators of the cable's own connectors, e.g. "H1"/"H2". */
  from_connector_name?: string
  to_connector_name?: string
  /** Two-ended cables only; a branched cable states one path per branch. */
  path?: Point3[]
}

expectTypesMatch<CadCable, InferredCadCable>(true)
