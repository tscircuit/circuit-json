import { expect, test } from "bun:test"
import { source_simple_pin_header } from "src/source/source_simple_pin_header"

test("source_simple_pin_header parses optional is_right_angle boolean", () => {
  const straight = source_simple_pin_header.parse({
    type: "source_component",
    source_component_id: "sc_1",
    ftype: "simple_pin_header",
    name: "J1",
    pin_count: 4,
    is_right_angle: false,
  })
  expect(straight.is_right_angle).toBe(false)
  expect(straight.gender).toBe("male")

  const rightAngle = source_simple_pin_header.parse({
    type: "source_component",
    source_component_id: "sc_2",
    ftype: "simple_pin_header",
    name: "J2",
    pin_count: 4,
    gender: "female",
    is_right_angle: true,
  })
  expect(rightAngle.is_right_angle).toBe(true)
  expect(rightAngle.gender).toBe("female")

  const omitted = source_simple_pin_header.parse({
    type: "source_component",
    source_component_id: "sc_3",
    ftype: "simple_pin_header",
    name: "J3",
    pin_count: 2,
  })
  expect(omitted.is_right_angle).toBeUndefined()
})
