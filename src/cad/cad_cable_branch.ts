import { z } from "zod"
import { point3, type Point3 } from "../common"
import { length } from "../units"
import { expectTypesMatch } from "../utils/expect-types-match"
import { cad_cable_path } from "./cad_cable"

export const cad_cable_branch = z
  .object({
    type: z.literal("cad_cable_branch"),
    cad_cable_branch_id: z.string().min(1),
    cad_cable_id: z.string().min(1),
    to_source_component_id: z.string(),
    to_connector_pin1_position: point3
      .refine(
        (point) => [point.x, point.y, point.z].every(Number.isFinite),
        "Connector pin 1 positions must be finite",
      )
      .optional()
      .describe(
        "Resolved pin 1 position at this branch connector's mating face, as on cad_cable.",
      ),
    to_connector_cableprinter_string: z
      .string()
      .min(1)
      .describe(
        'Cableprinter connector definition of this branch\'s own connector, e.g. "jst_ph_pins3".',
      ),
    to_connector_name: z
      .string()
      .trim()
      .min(1)
      .optional()
      .describe('Designator of this branch\'s connector, e.g. "P2".'),
    nominal_length: length
      .pipe(z.number().finite().positive())
      .optional()
      .describe(
        "Manufactured length in millimeters from the cable's from connector wire exit to this branch connector's wire exit, trunk included. A build specification, independent of the routed path and its slack.",
      ),
    length_tolerance: length
      .pipe(z.number().finite().nonnegative())
      .optional()
      .describe(
        "Symmetric plus/minus tolerance on nominal_length, in millimeters.",
      ),
    path: cad_cable_path.describe(
      "Resolved centerline of this leg from the cable's from connector wire exit to this branch connector's wire exit, in right-handed circuit world, millimeters. Legs of one cable share their first sample. Includes routing/slack; renderers must not recompute the path.",
    ),
  })
  .refine(
    (branch) =>
      branch.length_tolerance === undefined ||
      branch.nominal_length !== undefined,
    {
      message: "length_tolerance requires nominal_length",
      path: ["length_tolerance"],
    },
  )
  .describe(
    "One leg of a branched cad_cable: the wires that run from the cable's from connector to this leg's own connector. A branched cable has two or more. Which wires belong to a leg is stated by cad_cable_wire.cad_cable_branch_id.",
  )

/** One leg of a branched cable, ending in its own connector. */
export interface CadCableBranch {
  type: "cad_cable_branch"
  cad_cable_branch_id: string
  cad_cable_id: string
  to_source_component_id: string
  to_connector_pin1_position?: Point3
  /** This branch's own connector, e.g. "jst_ph_pins3". */
  to_connector_cableprinter_string: string
  /** Designator of this branch's connector, e.g. "P2". */
  to_connector_name?: string
  /** From connector wire exit to this branch's wire exit, mm, trunk included. */
  nominal_length?: number
  /** Symmetric plus/minus tolerance on nominal_length, mm. Requires nominal_length. */
  length_tolerance?: number
  path: Point3[]
}

export type CadCableBranchInput = z.input<typeof cad_cable_branch>
expectTypesMatch<CadCableBranch, z.infer<typeof cad_cable_branch>>(true)
