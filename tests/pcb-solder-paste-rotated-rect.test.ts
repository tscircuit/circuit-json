import { expect, test } from "bun:test"
import { any_circuit_element } from "src/any_circuit_element"
import {
  type PcbSolderPasteRotatedRect,
  pcb_solder_paste,
} from "src/pcb/pcb_solder_paste"
import type { Rotation } from "src/units"
import { expectTypesMatch } from "src/utils/expect-types-match"

expectTypesMatch<PcbSolderPasteRotatedRect["ccw_rotation"], Rotation>(true)

const baseInput = {
  type: "pcb_solder_paste" as const,
  shape: "rotated_rect" as const,
  x: 1,
  y: 2,
  width: 1.5,
  height: 0.8,
  layer: "top" as const,
}

test("pcb_solder_paste rotated_rect parses numeric, deg, and rad rotations", () => {
  const degPaste = pcb_solder_paste.parse({
    ...baseInput,
    ccw_rotation: "-45deg",
  })
  expect(degPaste).toMatchObject({
    shape: "rotated_rect",
    ccw_rotation: -45,
  })
  expect(any_circuit_element.parse(degPaste)).toEqual(degPaste)

  const radPaste = pcb_solder_paste.parse({
    ...baseInput,
    ccw_rotation: `${Math.PI / 2}rad`,
  })
  expect(radPaste.shape).toBe("rotated_rect")
  if (radPaste.shape !== "rotated_rect") {
    throw new Error("Expected rotated_rect")
  }
  expect(radPaste.ccw_rotation).toBeCloseTo(90)

  const numericPaste = pcb_solder_paste.parse({
    ...baseInput,
    ccw_rotation: 30,
  })
  if (numericPaste.shape !== "rotated_rect") {
    throw new Error("Expected rotated_rect")
  }
  expect(numericPaste.ccw_rotation).toBe(30)
})

test("pcb_solder_paste rotated_rect does not convert length units as rotation angles", () => {
  const inchResult = pcb_solder_paste.safeParse({
    ...baseInput,
    ccw_rotation: "1in",
  })
  if (inchResult.success && inchResult.data.shape === "rotated_rect") {
    expect(inchResult.data.ccw_rotation).not.toBe(25.4)
  }

  const meterResult = pcb_solder_paste.safeParse({
    ...baseInput,
    ccw_rotation: "1m",
  })
  if (meterResult.success && meterResult.data.shape === "rotated_rect") {
    expect(meterResult.data.ccw_rotation).not.toBe(1000)
  }
})

test("pcb_solder_paste rotated_rect rejects non-finite and invalid rotations", () => {
  for (const ccw_rotation of [
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    Number.NaN,
    "invalid",
    "",
  ]) {
    expect(
      pcb_solder_paste.safeParse({
        ...baseInput,
        ccw_rotation,
      }).success,
    ).toBe(false)
  }
})
