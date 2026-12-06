import { expect, test } from "bun:test"
import { any_circuit_element } from "../src/any_circuit_element"
import { pcb_plated_hole, type PcbPlatedHole } from "../src/pcb/pcb_plated_hole"
import { pcb_via, type PcbVia } from "../src/pcb/pcb_via"

test("pcb_plated_hole preserves per-layer circle pad_stack (PMP22650 MP1 pattern)", () => {
  const input = {
    type: "pcb_plated_hole" as const,
    shape: "circle" as const,
    x: 0,
    y: 0,
    outer_diameter: 2.0,
    hole_diameter: 1.0,
    layers: ["top", "inner1", "inner2", "bottom"] as const,
    pad_stack: [
      { layer: "top", shape: "circle", outer_diameter: "2mm" },
      { layer: "inner1", shape: "circle", outer_diameter: 1.4 },
      { layer: "inner2", shape: "circle", outer_diameter: 1.4 },
      { layer: "bottom", shape: "circle", outer_diameter: 2.0 },
    ],
  }

  for (const schema of [pcb_plated_hole, any_circuit_element]) {
    const parsed = schema.parse(input) as PcbPlatedHole
    expect(parsed.pad_stack).toEqual([
      { layer: "top", shape: "circle", outer_diameter: 2 },
      { layer: "inner1", shape: "circle", outer_diameter: 1.4 },
      { layer: "inner2", shape: "circle", outer_diameter: 1.4 },
      { layer: "bottom", shape: "circle", outer_diameter: 2 },
    ])
    expect(schema.parse(parsed)).toEqual(parsed)
  }
})

test("pcb_plated_hole preserves mixed-shape pad_stack (PMP22773 J1 pin 1 pattern)", () => {
  const input = {
    type: "pcb_plated_hole" as const,
    shape: "circle" as const,
    x: 5,
    y: -3,
    outer_diameter: 1.8,
    hole_diameter: 1.0,
    layers: ["top", "inner1", "bottom"] as const,
    pad_stack: [
      { layer: "top", shape: "circle", outer_diameter: 1.8 },
      {
        layer: { name: "inner1" },
        shape: "rect",
        width: 1.8,
        height: 1.6,
        rect_border_radius: 0.1,
        ccw_rotation: "90deg",
      },
      {
        layer: "bottom",
        shape: "rect",
        width: 2.0,
        height: 1.8,
        offset_x: 0.2,
        offset_y: -0.1,
      },
    ],
  }

  for (const schema of [pcb_plated_hole, any_circuit_element]) {
    const parsed = schema.parse(input) as PcbPlatedHole
    expect(parsed.pad_stack).toEqual([
      { layer: "top", shape: "circle", outer_diameter: 1.8 },
      {
        layer: "inner1",
        shape: "rect",
        width: 1.8,
        height: 1.6,
        rect_border_radius: 0.1,
        ccw_rotation: 90,
      },
      {
        layer: "bottom",
        shape: "rect",
        width: 2,
        height: 1.8,
        offset_x: 0.2,
        offset_y: -0.1,
      },
    ])
  }
})

test("pcb_via preserves circle, rect, pill, and polygon pad_stack entries", () => {
  const input = {
    type: "pcb_via" as const,
    x: 1,
    y: 2,
    outer_diameter: 0.6,
    hole_diameter: 0.25,
    layers: ["top", "inner1", "inner2", "bottom"] as const,
    pad_stack: [
      { layer: "top", shape: "circle", outer_diameter: 0.7 },
      { layer: "inner1", shape: "rect", width: 0.6, height: 0.5 },
      {
        layer: "inner2",
        shape: "pill",
        width: 0.8,
        height: 0.45,
        ccw_rotation: 45,
      },
      {
        layer: "bottom",
        shape: "polygon",
        points: [
          { x: -0.4, y: -0.4 },
          { x: 0.4, y: -0.4 },
          { x: 0.4, y: 0.4 },
          { x: -0.4, y: 0.4 },
        ],
      },
    ],
  }

  for (const schema of [pcb_via, any_circuit_element]) {
    const parsed = schema.parse(input) as PcbVia
    expect(parsed.pad_stack).toEqual([
      { layer: "top", shape: "circle", outer_diameter: 0.7 },
      { layer: "inner1", shape: "rect", width: 0.6, height: 0.5 },
      {
        layer: "inner2",
        shape: "pill",
        width: 0.8,
        height: 0.45,
        ccw_rotation: 45,
      },
      {
        layer: "bottom",
        shape: "polygon",
        points: [
          { x: -0.4, y: -0.4 },
          { x: 0.4, y: -0.4 },
          { x: 0.4, y: 0.4 },
          { x: -0.4, y: 0.4 },
        ],
      },
    ])
    expect(schema.parse(parsed)).toEqual(parsed)
  }
})

test("pcb_plated_hole preserves pad_stack across all plated-hole variants", () => {
  const pad_stack = [
    { layer: "top" as const, shape: "circle" as const, outer_diameter: 2.2 },
    {
      layer: "bottom" as const,
      shape: "pill" as const,
      width: 2.4,
      height: 1.6,
    },
  ]

  const variants = [
    {
      type: "pcb_plated_hole",
      shape: "oval",
      x: 0,
      y: 0,
      outer_width: 2,
      outer_height: 1.5,
      hole_width: 1,
      hole_height: 0.8,
      ccw_rotation: 0,
      layers: ["top", "bottom"],
      pad_stack,
    },
    {
      type: "pcb_plated_hole",
      shape: "circular_hole_with_rect_pad",
      x: 0,
      y: 0,
      hole_shape: "circle",
      pad_shape: "rect",
      hole_diameter: 1,
      rect_pad_width: 2,
      rect_pad_height: 2,
      layers: ["top", "bottom"],
      pad_stack,
    },
    {
      type: "pcb_plated_hole",
      shape: "pill_hole_with_rect_pad",
      x: 0,
      y: 0,
      hole_shape: "pill",
      pad_shape: "rect",
      hole_width: 1.2,
      hole_height: 0.8,
      rect_pad_width: 2.2,
      rect_pad_height: 1.6,
      layers: ["top", "bottom"],
      pad_stack,
    },
    {
      type: "pcb_plated_hole",
      shape: "rotated_pill_hole_with_rect_pad",
      x: 0,
      y: 0,
      hole_shape: "rotated_pill",
      pad_shape: "rect",
      hole_width: 1.2,
      hole_height: 0.8,
      hole_ccw_rotation: 30,
      rect_pad_width: 2.2,
      rect_pad_height: 1.6,
      rect_ccw_rotation: 30,
      layers: ["top", "bottom"],
      pad_stack,
    },
    {
      type: "pcb_plated_hole",
      shape: "hole_with_polygon_pad",
      x: 0,
      y: 0,
      hole_shape: "circle",
      hole_diameter: 1,
      pad_outline: [
        { x: -1, y: -1 },
        { x: 1, y: -1 },
        { x: 0, y: 1 },
      ],
      layers: ["top", "bottom"],
      pad_stack,
    },
  ]

  for (const variant of variants) {
    const parsed = pcb_plated_hole.parse(variant) as PcbPlatedHole
    expect(parsed.pad_stack).toEqual(pad_stack)
  }
})

test("omitted pad_stack stays absent for backward compatibility", () => {
  const hole = pcb_plated_hole.parse({
    type: "pcb_plated_hole",
    shape: "circle",
    x: 0,
    y: 0,
    outer_diameter: 1.6,
    hole_diameter: 0.8,
    layers: ["top", "bottom"],
  })
  const via = pcb_via.parse({
    type: "pcb_via",
    x: 1,
    y: 2,
    layers: ["top", "bottom"],
  })

  expect(hole).not.toHaveProperty("pad_stack")
  expect(via).not.toHaveProperty("pad_stack")
})

test("pad_stack rejects invalid layers, duplicate layers, non-positive sizes, and <3 polygon points", () => {
  const baseVia = {
    type: "pcb_via",
    x: 0,
    y: 0,
    layers: ["top", "bottom"],
  }

  // Invalid layer
  expect(
    pcb_via.safeParse({
      ...baseVia,
      pad_stack: [{ layer: "inner9", shape: "circle", outer_diameter: 1 }],
    }).success,
  ).toBe(false)

  // Duplicate layer entries
  expect(
    pcb_via.safeParse({
      ...baseVia,
      pad_stack: [
        { layer: "top", shape: "circle", outer_diameter: 1.2 },
        { layer: { name: "top" }, shape: "rect", width: 1.4, height: 1.4 },
      ],
    }).success,
  ).toBe(false)

  // Non-positive dimensions
  expect(
    pcb_via.safeParse({
      ...baseVia,
      pad_stack: [{ layer: "top", shape: "circle", outer_diameter: 0 }],
    }).success,
  ).toBe(false)
  expect(
    pcb_via.safeParse({
      ...baseVia,
      pad_stack: [{ layer: "top", shape: "rect", width: -1, height: 1 }],
    }).success,
  ).toBe(false)

  // Polygon with fewer than 3 points
  expect(
    pcb_via.safeParse({
      ...baseVia,
      pad_stack: [
        {
          layer: "bottom",
          shape: "polygon",
          points: [
            { x: 0, y: 0 },
            { x: 1, y: 0 },
          ],
        },
      ],
    }).success,
  ).toBe(false)
})
