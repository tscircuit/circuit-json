import { expect, test } from "bun:test"
import { source_trace } from "../src/source/source_trace"

test("source_trace preserves optional nonnegative trace clearance in mm", () => {
  const trace = {
    type: "source_trace",
    source_trace_id: "source_trace_0",
    connected_source_port_ids: ["source_port_0", "source_port_1"],
    connected_source_net_ids: [],
  }

  expect(source_trace.parse(trace)).not.toHaveProperty("min_trace_clearance")
  for (const min_trace_clearance of [0, 0.254]) {
    const parsed = source_trace.parse({ ...trace, min_trace_clearance })
    expect(parsed.min_trace_clearance).toBe(min_trace_clearance)
  }
  for (const min_trace_clearance of [-0.1, NaN, Infinity, "1mm", null]) {
    const result = source_trace.safeParse({ ...trace, min_trace_clearance })
    expect(result.success).toBe(false)
  }
})
