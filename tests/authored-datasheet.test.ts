import { expect, test } from "bun:test"
import {
  any_circuit_element,
  datasheet_block,
  datasheet_document,
} from "../src"

const document = {
  type: "datasheet_document",
  datasheet_document_id: "timer",
  part: "NE555",
  title: "Precision timer",
  revision: "A",
  date: "2026-12-06",
  paper_size: "letter",
  section_numbering: "decimal",
}
const block = {
  type: "datasheet_block",
  datasheet_document_id: "timer",
  datasheet_block_id: "reset",
  parent_datasheet_block_id: "application",
  order: 1,
}

test("an authored sheet round-trips alongside other circuit elements", () => {
  const line = {
    type: "schematic_line",
    schematic_line_id: "wire",
    x1: 0,
    y1: 0,
    x2: 1,
    y2: 2,
    color: "black",
    is_dashed: false,
  }
  const figure = {
    ...block,
    content: {
      kind: "schematic",
      alt: "Reset circuit",
      size: "regular",
      circuit_json: [line],
    },
  }
  const text = {
    ...block,
    datasheet_block_id: "text",
    order: 2,
    content: {
      kind: "paragraph",
      tone: "body",
      runs: [
        { kind: "ref", text: "Figure 1", target_datasheet_block_id: "reset" },
      ],
    },
  }
  const elements = [document, figure, text, line]
  expect(JSON.stringify(any_circuit_element.array().parse(elements))).toBe(
    JSON.stringify(
      any_circuit_element.array().parse(JSON.parse(JSON.stringify(elements))),
    ),
  )
  expect(any_circuit_element.array().parse(elements)).toMatchObject(elements)
  expect(
    datasheet_document.safeParse({ ...document, date: "2025-02-29" }).success,
  ).toBe(false)
  expect(
    datasheet_block.safeParse({
      ...figure,
      content: { ...figure.content, circuit_json: [document] },
    }).success,
  ).toBe(false)
  expect(
    datasheet_block.safeParse({ ...text, parent_datasheet_block_id: "text" })
      .success,
  ).toBe(false)
})

test("table grouping and axes have usable geometry", () => {
  const table = {
    kind: "table",
    columns: ["Symbol", "Max"],
    rows: [["VCC", 16]],
    groups: [{ title: "Rating", span: 2 }],
  }
  expect(
    datasheet_block.parse({ ...block, content: table }).content,
  ).toMatchObject(table)
  expect(
    datasheet_block.safeParse({
      ...block,
      content: { ...table, rows: [["VCC"]] },
    }).success,
  ).toBe(false)
  expect(
    datasheet_block.safeParse({
      ...block,
      content: { ...table, groups: [{ title: "Ratings", span: 3 }] },
    }).success,
  ).toBe(false)
  const axis = { label: "Time (s)", domain: [0, 1], ticks: [0, 1] }
  const plot = {
    kind: "plot",
    caption: "Pulse",
    x_axis: axis,
    y_axis: axis,
    series: [
      {
        name: "Output",
        points: [
          [0, 0],
          [1, 1],
        ],
      },
    ],
  }
  expect(
    datasheet_block.parse({ ...block, content: plot }).content,
  ).toMatchObject(plot)
  expect(
    datasheet_block.safeParse({
      ...block,
      content: { ...plot, x_axis: { ...axis, domain: [1, 1] } },
    }).success,
  ).toBe(false)
})
