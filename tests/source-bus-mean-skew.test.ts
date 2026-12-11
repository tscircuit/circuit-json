import { expect, test } from "bun:test"
import { source_bus, type SourceBusInput } from "../src"

test("preserves the declared mean reference in source bus JSON", () => {
  const bus: SourceBusInput = {
    type: "source_bus",
    source_bus_id: "data_bus",
    source_trace_ids: ["DQ0", "DQ1"],
    max_length_skew: 2.54,
    length_skew_reference: "mean",
  }
  expect(source_bus.parse(bus)).toEqual(bus)
  expect(
    source_bus.parse({
      type: "source_bus",
      source_bus_id: "default_bus",
      source_trace_ids: ["DQ0"],
    }).length_skew_reference,
  ).toBeUndefined()
  expect(() =>
    source_bus.parse({ ...bus, length_skew_reference: "median" }),
  ).toThrow()
})
