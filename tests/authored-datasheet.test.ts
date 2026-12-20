import { expect, test } from "bun:test"
import {
  any_circuit_element,
  datasheet_block_plot,
  datasheet_block_plot_series,
  datasheet_block_schematic,
  datasheet_block_schematic_element,
  datasheet_block_table,
  datasheet_block_table_row,
  datasheet_block_text_run,
  datasheet_document,
} from "../src"

const root = { datasheet_document_id: "timer", order: 0 }
const table = {
  type: "datasheet_block_table" as const,
  datasheet_block_table_id: "ratings",
  ...root,
  columns: ["Symbol", "Maximum"],
}
const row = {
  type: "datasheet_block_table_row",
  ...root,
  parent_datasheet_block_id: "ratings",
  cells: ["VCC", 16],
}
test("tables and rows are independently addressable Circuit JSON records", () => {
  const parsed = [table, row].map((r) => any_circuit_element.parse(r))
  expect(parsed[0]).toEqual(table)
  expect(parsed[1]).toMatchObject(row)
  expect(
    datasheet_block_table_row.parse(row).datasheet_block_table_row_id,
  ).toStartWith("datasheet_block_table_row_")
  expect(
    datasheet_block_table.safeParse({ ...table, widths: [1] }).success,
  ).toBe(false)
  expect(
    datasheet_block_table_row.safeParse({
      ...row,
      parent_datasheet_block_id: undefined,
    }).success,
  ).toBe(false)
  expect(
    any_circuit_element.safeParse({
      ...root,
      type: "datasheet_block",
      content: { kind: "table", rows: [] },
    }).success,
  ).toBe(false)
})
test("text uses ordered records with typed link and reference destinations", () => {
  const span = {
    ...root,
    type: "datasheet_block_text_run",
    parent_datasheet_block_id: "description",
    text: "Absolute maximum ratings",
  }
  expect(
    datasheet_block_text_run.safeParse({ ...span, format: "ref" }).success,
  ).toBe(false)
  expect(
    datasheet_block_text_run.parse({
      ...span,
      format: "ref",
      target_datasheet_block_id: "ratings",
    }),
  ).toMatchObject({ target_datasheet_block_id: "ratings" })
  expect(
    datasheet_block_text_run.safeParse({
      ...span,
      format: "link",
      href: "javascript:void(0)",
    }).success,
  ).toBe(false)
})
test("a schematic element validates one native row with figure-local IDs", () => {
  const item = {
    ...root,
    type: "datasheet_block_schematic_element",
    parent_datasheet_block_id: "reset",
    element: {
      type: "schematic_line",
      schematic_line_id: "wire",
      x1: 0,
      x2: 1,
      y1: 0,
      y2: 1,
      stroke_width: 0.05,
    },
  }
  expect(datasheet_block_schematic_element.parse(item).element).toMatchObject(
    item.element,
  )
  expect(
    datasheet_block_schematic_element.safeParse({
      ...item,
      element: { type: "schematic_line" },
    }).success,
  ).toBe(false)
  expect(
    datasheet_block_schematic_element.safeParse({
      ...item,
      element: { type: "pcb_board", pcb_board_id: "pcb" },
    }).success,
  ).toBe(false)
  expect(
    datasheet_block_schematic.safeParse({
      ...root,
      type: "datasheet_block_schematic",
      size: "regular",
      alt: "Pull-up",
      viewport_min_x: 0,
    }).success,
  ).toBe(false)
})
test("dates and flat metadata, axis bounds and ticks are validated", () => {
  const doc = {
    type: "datasheet_document",
    part: "NE555",
    title: "Timer",
    revision: "A",
    date: "2026-12-07",
    paper_size: "letter",
    section_numbering: "decimal",
  }
  const record: Record<string, unknown> = datasheet_document.parse(doc)
  expect(record.type).toBe("datasheet_document")
  expect(
    datasheet_document.safeParse({ ...doc, date: "unknown" }).success,
  ).toBe(false)
  expect(
    datasheet_document.safeParse({ ...doc, logo_href: "https://example.com" })
      .success,
  ).toBe(false)
  expect(
    datasheet_document.parse({
      ...doc,
      logo_src: "logo.svg",
      logo_alt: "Timer Lab",
    }).logo_alt,
  ).toBe("Timer Lab")
  expect(
    datasheet_document.safeParse({ ...doc, source_code: "ref" }).success,
  ).toBe(false)
  const plot = {
    ...root,
    type: "datasheet_block_plot",
    caption: "Charging",
    x_label: "t",
    x_domain: [0, 1],
    x_ticks: [0, 1],
    y_label: "V",
    y_domain: [0, 5],
    y_ticks: [0, 5],
  }
  expect(datasheet_block_plot.safeParse(plot).success).toBe(true)
  expect(
    datasheet_block_plot.safeParse({ ...plot, y_ticks: [0, 6] }).success,
  ).toBe(false)
})

test("plot samples pair corresponding X and Y values", () => {
  const series = {
    ...root,
    type: "datasheet_block_plot_series",
    parent_datasheet_block_id: "charge",
    name: "VOUT",
    x_values: [0, 1, 2],
    y_values: [0, 3.16, 4.32],
  }
  expect(datasheet_block_plot_series.parse(series)).toMatchObject(series)
  expect(
    datasheet_block_plot_series.safeParse({ ...series, y_values: [0, 3.16] })
      .success,
  ).toBe(false)
})
