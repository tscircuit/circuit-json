import { expect, test } from "bun:test"
import { pcb_solder_paste } from "src/pcb/pcb_solder_paste"

test("rect and rotated_rect solder paste keep a corner radius", () => {
  const rectPaste = pcb_solder_paste.parse({
    type: "pcb_solder_paste",
    shape: "rect",
    x: 0,
    y: 0,
    width: 1.2,
    height: 0.8,
    corner_radius: 0.15,
    layer: "top",
  })
  const rotatedRectPaste = pcb_solder_paste.parse({
    type: "pcb_solder_paste",
    shape: "rotated_rect",
    x: 0,
    y: 0,
    width: 1.2,
    height: 0.8,
    corner_radius: 0.15,
    ccw_rotation: 45,
    layer: "top",
  })

  expect(rectPaste).toMatchObject({ shape: "rect", corner_radius: 0.15 })
  expect(rotatedRectPaste).toMatchObject({
    shape: "rotated_rect",
    corner_radius: 0.15,
  })
})
