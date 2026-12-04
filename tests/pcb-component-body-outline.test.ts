import { expect, test } from "bun:test"
import { any_circuit_element, pcb_component } from "../src"

test("physical body outlines survive parsing without being inferred from copper", () => {
  const component = {
    type: "pcb_component",
    source_component_id: "source_component_1",
    center: { x: 0, y: 0 },
    width: 6.3847,
    height: 1.62,
    rotation: 0,
    layer: "top",
  }
  const body = [
    { x: -2.25, y: -1.5 },
    { x: 2.25, y: -1.5 },
    { x: 2.25, y: 1.5 },
    { x: -2.25, y: 1.5 },
  ]
  expect(
    any_circuit_element.parse({ ...component, body_outline: body }),
  ).toMatchObject({ body_outline: body, width: 6.3847, height: 1.62 })
  expect(pcb_component.parse(component)).not.toHaveProperty("body_outline")
  expect(
    pcb_component.safeParse({ ...component, body_outline: body.slice(0, 2) })
      .success,
  ).toBe(false)
})
