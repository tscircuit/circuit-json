import { expect, test } from "bun:test"
import { pcb_component } from "../src/pcb/pcb_component"
import { rotation } from "../src/units"

test("a trailing space does not turn a half turn into 3.14 degrees", () => {
  expect(rotation.parse(`${Math.PI}rad `)).toBeCloseTo(180, 10)
})

test("radians keep their sign and scale with surrounding whitespace", () => {
  expect(rotation.parse("  -1.5 rad\t")).toBeCloseTo(-270 / Math.PI, 10)
  expect(rotation.parse("1e-3rad\n")).toBeCloseTo(0.18 / Math.PI, 10)
})

test("PCB components use the same degree conversion", () => {
  const part = pcb_component.parse({
    type: "pcb_component",
    pcb_component_id: "pcb_component_1",
    source_component_id: "source_component_1",
    center: { x: 0, y: 0 },
    layer: "top",
    width: 2,
    height: 1,
    rotation: `${Math.PI / 2}rad `,
  })
  expect(part.rotation).toBeCloseTo(90, 10)
})

test("numeric, unitless, degree and unpadded radian inputs are unchanged", () => {
  expect(rotation.parse(0)).toBe(0)
  expect(rotation.parse(" -15.5 ")).toBe(-15.5)
  expect(rotation.parse("90deg ")).toBe(90)
  expect(rotation.parse("1rad")).toBeCloseTo(180 / Math.PI, 10)
})
