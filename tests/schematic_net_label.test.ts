import { test, expect } from "bun:test"
import { schematic_net_label } from "../src/schematic/schematic_net_label"

test("preserves an optional positive font size in the label's schematic unit", () => {
  const label = {
    type: "schematic_net_label",
    source_net_id: "net_pb7",
    center: { x: 0, y: 0 },
    anchor_side: "left",
    text: "PB7",
  }
  expect(schematic_net_label.parse(label)).not.toHaveProperty("font_size")
  expect(
    schematic_net_label.parse({ ...label, font_size: 1.27 }).font_size,
  ).toBe(1.27)
  for (const font_size of [0, -1, Infinity, NaN]) {
    expect(schematic_net_label.safeParse({ ...label, font_size }).success).toBe(
      false,
    )
  }
})

test("schematic_net_label.is_movable defaults to undefined", () => {
  const label = schematic_net_label.parse({
    type: "schematic_net_label",
    source_net_id: "net1",
    center: { x: 0, y: 0 },
    anchor_side: "top",
    text: "NET1",
  })
  expect(label.is_movable).toBeUndefined()
})

test("schematic_net_label.is_movable can be false", () => {
  const label = schematic_net_label.parse({
    type: "schematic_net_label",
    source_net_id: "net1",
    center: { x: 0, y: 0 },
    anchor_side: "top",
    text: "NET1",
    is_movable: false,
  })
  expect(label.is_movable).toBe(false)
})

test("display_superscript is an optional display-only string", () => {
  const input = {
    type: "schematic_net_label",
    source_net_id: "net_gnd",
    center: { x: 0, y: 0 },
    anchor_side: "left",
    text: "GND",
  }
  for (const suffix of [undefined, "", "1", "12", "A"]) {
    const label = schematic_net_label.parse({
      ...input,
      display_superscript: suffix,
    })
    if (suffix === undefined) expect(label.display_superscript).toBeUndefined()
    else expect(label.display_superscript).toBe(suffix)
    expect(label.text).toBe("GND")
    expect(label.source_net_id).toBe("net_gnd")
  }
  expect(
    schematic_net_label.safeParse({ ...input, display_superscript: 1 }).success,
  ).toBe(false)
})
