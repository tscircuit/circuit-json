import { expect, test } from "bun:test"
import { source_pin_attributes } from "../src"

test("hard capacitor bounds accept complete scalar capacitances and reject other units, ranges and prose", () => {
  for (const field of [
    "min_decoupling_capacitance",
    "max_decoupling_capacitance",
  ] as const) {
    for (const input of [1e-6, "1uF", "1 µF", "1μF", "1e-6", "1000nF"]) {
      expect(
        source_pin_attributes.parse({ [field]: input })[field],
      ).toBeCloseTo(1e-6, 12)
    }
    for (const input of [
      "1V",
      "1uF to 10uF",
      "1uF + 10uF",
      "1uF extra",
      "1u",
      0,
      -1,
      Infinity,
      NaN,
    ]) {
      expect(source_pin_attributes.safeParse({ [field]: input }).success).toBe(
        false,
      )
    }
  }
})
