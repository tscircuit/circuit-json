import { expect, test } from "bun:test"
import {
  any_circuit_element,
  datasheet_block,
  datasheet_document,
  datasheet_schematic_element,
  type DatasheetBlockInput,
  type DatasheetDocumentInput,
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

test("authored records generate IDs and keep explicit reference targets", () => {
  const input: DatasheetDocumentInput = {
    type: "datasheet_document",
    part: "NE555",
    title: "Precision timer",
    revision: "A",
    date: "2026-12-06",
    paper_size: "letter",
    section_numbering: "decimal",
  }
  const doc = datasheet_document.parse(input)
  expect(doc.datasheet_document_id).toMatch(/^datasheet_document_/)
  const element: DatasheetBlockInput = {
    type: "datasheet_block",
    datasheet_document_id: doc.datasheet_document_id,
    order: 0,
    content: { kind: "code", text: "help" },
  }
  expect(datasheet_block.parse(element).datasheet_block_id).toMatch(
    /^datasheet_block_/,
  )
  expect(
    datasheet_block.parse({ ...element, datasheet_block_id: "commands" })
      .datasheet_block_id,
  ).toBe("commands")
})

test("figure elements apply the same native schema and units as top-level elements", () => {
  const pot = {
    type: "source_component",
    ftype: "simple_potentiometer",
    source_component_id: "knob",
    name: "R1",
    max_resistance: "10k",
  }
  const line = {
    type: "schematic_line",
    schematic_line_id: "L1",
    x1: "1mm",
    y1: 0,
    x2: 2,
    y2: 3,
  }
  const metadata = {
    type: "source_datasheet",
    source_datasheet_id: "spec",
    manufacturer_part_number: "R1",
    datasheet_pdf_urls: [],
  }
  const records = [pot, line, metadata]
  const topLevel = records.map((item) => any_circuit_element.parse(item))
  expect(topLevel[0]).toMatchObject({ max_resistance: 10000 })
  expect(topLevel[1]).toMatchObject({ x1: 1, is_dashed: false })
  const figure = datasheet_block.parse({
    ...block,
    content: {
      kind: "schematic",
      alt: "Level control",
      size: "regular",
      circuit_json: records,
    },
  })
  expect(figure.content).toMatchObject({
    kind: "schematic",
    circuit_json: topLevel,
  })
  expect(
    datasheet_schematic_element.safeParse({
      type: "pcb_board",
      pcb_board_id: "board",
    }).success,
  ).toBe(false)
})
