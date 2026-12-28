import { expectTypesMatch } from "src/utils/expect-types-match"
import { z } from "zod"

export interface SourceTrace {
  type: "source_trace"
  source_trace_id: string
  connected_source_port_ids: string[]
  connected_source_net_ids: string[]
  subcircuit_id?: string
  subcircuit_connectivity_map_key?: string
  max_length?: number
  max_via_count?: number
  name?: string
  display_name?: string
  min_trace_thickness?: number
  /**
   * Minimum copper edge gap in mm from this trace to a different net's
   * trace, pad, or via on a shared layer. The strictest applicable board,
   * net, or trace minimum on either side of the gap takes precedence.
   */
  min_trace_clearance?: number
}

export const source_trace = z.object({
  type: z.literal("source_trace"),
  source_trace_id: z.string(),
  connected_source_port_ids: z.array(z.string()),
  connected_source_net_ids: z.array(z.string()),
  subcircuit_id: z.string().optional(),
  subcircuit_connectivity_map_key: z.string().optional(),
  max_length: z.number().optional(),
  max_via_count: z.number().int().nonnegative().optional(),
  name: z.string().optional(),
  min_trace_thickness: z.number().optional(),
  min_trace_clearance: z.number().finite().nonnegative().optional(),
  display_name: z.string().optional(),
})

type InferredSourceTrace = z.infer<typeof source_trace>

expectTypesMatch<SourceTrace, InferredSourceTrace>(true)
