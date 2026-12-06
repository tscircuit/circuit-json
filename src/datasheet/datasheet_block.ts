import { z } from "zod"
import { expectTypesMatch } from "../utils/expect-types-match"
import {
  datasheet_label as label,
  datasheet_web_url,
} from "./datasheet_document"
import {
  datasheet_schematic_element,
  type DatasheetSchematicElement,
} from "./schematic_elements"

export interface DatasheetRegion {
  /** Absolute distances in print points, from the page's top-left; +X right, +Y down. */
  min_x?: number
  min_y: number
  width?: number
  height?: number
  framed?: boolean
}

export type DatasheetInline =
  | { kind: "plain" | "strong" | "em" | "code" | "sub" | "sup"; text: string }
  | { kind: "link"; text: string; href: string }
  | { kind: "ref"; text: string; target_datasheet_block_id: string }

export interface DatasheetAxis {
  label: string
  domain: [number, number]
  ticks: number[]
}

export interface DatasheetFigure {
  alt: string
  caption?: string
  size: "compact" | "regular" | "wide"
}

export interface DatasheetTable {
  kind: "table"
  caption?: string
  test_conditions?: string
  columns: string[]
  rows: (string | number)[][]
  widths?: number[]
  min_row_height?: number
  merge_columns?: string[]
  groups?: { title: string; span: number }[]
  row_groups?: { start: number; title: string }[]
  notes?: string[]
}

type Flatten<T> = T extends unknown ? { [K in keyof T]: T[K] } : never

export type DatasheetContent = Flatten<
  | {
      kind: "page"
      paper_size?: "letter" | "a4" | "a4_landscape"
      running_title?: string
    }
  | { kind: "region"; bounds: DatasheetRegion }
  | { kind: "columns" }
  | { kind: "group" }
  | {
      kind: "section"
      title: string
      level: number
      start: "flow" | "page"
      subtitle?: string
      layout?: "packaging" | "outline"
    }
  | { kind: "header"; title: string }
  | {
      kind: "contents"
      start?: "flow" | "page"
      entries: {
        target_datasheet_block_id: string
        title: string
        level: number
        number?: string
      }[]
    }
  | { kind: "paragraph"; tone: "body" | "note"; runs: DatasheetInline[] }
  | { kind: "code"; text: string }
  | {
      kind: "list"
      ordered: boolean
      items: (string | { text: string; items: string[] })[]
    }
  | { kind: "links"; items: [string, string][] }
  | { kind: "equation"; latex: string; alt: string }
  | DatasheetTable
  | (DatasheetFigure & { kind: "image"; src: string })
  | (DatasheetFigure & {
      kind: "schematic"
      circuit_json: DatasheetSchematicElement[]
      aspect_ratio?: number
      viewport?: { min_x: number; min_y: number; max_x: number; max_y: number }
      label_weight?: "normal" | "bold"
    })
  | {
      kind: "pinout"
      caption: string
      pins: [number, string, string, string][]
      view: "top" | "bottom"
      outline?: "dip" | "small_outline"
      package_labels?: string[]
      show_table: boolean
    }
  | {
      kind: "plot"
      caption: string
      x_axis: DatasheetAxis
      y_axis: DatasheetAxis
      series: { name: string; points: [number, number][] }[]
      legend?: "below" | "top_left" | "top_right"
    }
>

/** An ordered content node; parent IDs and inline reference targets belong to the same document. */
export interface DatasheetBlock {
  type: "datasheet_block"
  datasheet_block_id: string
  datasheet_document_id: string
  parent_datasheet_block_id?: string
  order: number
  name?: string
  /** Resolved section, figure or table number, without its prefix. */
  number?: string
  content: DatasheetContent
}

const finite = z.number().finite()
const positive = finite.positive()
const index = z.number().int().nonnegative()
const level = z.number().int().min(1).max(5)
const start = z.enum(["flow", "page"])
const axis = z.object({
  label,
  domain: z
    .tuple([finite, finite])
    .refine(([a, b]) => a < b, "Axis bounds must increase"),
  ticks: z.array(finite).min(2),
})
const region = z.object({
  min_x: finite.nonnegative().optional(),
  min_y: finite.nonnegative(),
  width: positive.optional(),
  height: positive.optional(),
  framed: z.boolean().optional(),
})
const figure = z.object({
  alt: label,
  caption: label.optional(),
  size: z.enum(["compact", "regular", "wide"]),
})
const bounds = z
  .object({ min_x: finite, min_y: finite, max_x: finite, max_y: finite })
  .refine(
    (b) => b.min_x < b.max_x && b.min_y < b.max_y,
    "Viewport bounds must increase",
  )
const inline = z.union([
  z.object({
    kind: z.enum(["plain", "strong", "em", "code", "sub", "sup"]),
    text: z.string(),
  }),
  z.object({ kind: z.literal("link"), text: label, href: datasheet_web_url }),
  z.object({
    kind: z.literal("ref"),
    text: label,
    target_datasheet_block_id: label,
  }),
])

const table = z
  .object({
    kind: z.literal("table"),
    caption: label.optional(),
    test_conditions: label.optional(),
    columns: z.array(label).min(1),
    rows: z.array(z.array(z.union([z.string(), finite]))).min(1),
    widths: z.array(positive).optional(),
    min_row_height: positive.optional(),
    merge_columns: z.array(label).optional(),
    groups: z
      .array(z.object({ title: z.string(), span: z.number().int().positive() }))
      .optional(),
    row_groups: z.array(z.object({ start: index, title: label })).optional(),
    notes: z.array(label).optional(),
  })
  .superRefine((t, ctx) => {
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message })
    t.rows.forEach((row, i) => {
      if (row.length !== t.columns.length)
        issue(["rows", i], "Supply one cell per column")
    })
    if (t.widths && t.widths.length !== t.columns.length)
      issue(["widths"], "Supply one weight per column")
    if (
      t.groups &&
      t.groups.reduce((sum, g) => sum + g.span, 0) !== t.columns.length
    )
      issue(["groups"], "Header spans must cover the columns")
    t.row_groups?.forEach((g, i, groups) => {
      if (
        g.start >= t.rows.length ||
        (i > 0 && g.start <= groups[i - 1]!.start)
      )
        issue(
          ["row_groups", i],
          "Row group starts must increase within the table",
        )
    })
    t.merge_columns?.forEach((col, i, cols) => {
      if (
        t.columns.filter((c) => c === col).length !== 1 ||
        cols.indexOf(col) !== i
      )
        issue(["merge_columns", i], "Identify a unique column heading once")
    })
  })

const content = z.union([
  z.object({
    kind: z.literal("page"),
    paper_size: z.enum(["letter", "a4", "a4_landscape"]).optional(),
    running_title: label.optional(),
  }),
  z.object({ kind: z.literal("region"), bounds: region }),
  z.object({ kind: z.literal("group") }),
  z.object({ kind: z.literal("columns") }),
  z.object({
    kind: z.literal("section"),
    title: label,
    level,
    start,
    subtitle: label.optional(),
    layout: z.enum(["packaging", "outline"]).optional(),
  }),
  z.object({ kind: z.literal("header"), title: label }),
  z.object({
    kind: z.literal("contents"),
    start: start.optional(),
    entries: z.array(
      z.object({
        target_datasheet_block_id: label,
        title: label,
        level,
        number: label.optional(),
      }),
    ),
  }),
  z.object({
    kind: z.literal("paragraph"),
    tone: z.enum(["body", "note"]),
    runs: z.array(inline),
  }),
  z.object({ kind: z.literal("code"), text: z.string().min(1) }),
  z.object({
    kind: z.literal("list"),
    ordered: z.boolean(),
    items: z
      .array(
        z.union([
          label,
          z.object({ text: label, items: z.array(label).min(1) }),
        ]),
      )
      .min(1),
  }),
  z.object({
    kind: z.literal("links"),
    items: z.array(z.tuple([label, datasheet_web_url])).min(1),
  }),
  z.object({ kind: z.literal("equation"), latex: label, alt: label }),
  table,
  figure.extend({ kind: z.literal("image"), src: label }),
  figure.extend({
    kind: z.literal("schematic"),
    circuit_json: z.array(datasheet_schematic_element).min(1),
    aspect_ratio: positive.optional(),
    viewport: bounds.optional(),
    label_weight: z.enum(["normal", "bold"]).optional(),
  }),
  z.object({
    kind: z.literal("pinout"),
    caption: label,
    pins: z
      .array(z.tuple([z.number().int().positive(), label, label, label]))
      .min(2),
    view: z.enum(["top", "bottom"]),
    outline: z.enum(["dip", "small_outline"]).optional(),
    package_labels: z.array(label).min(1).optional(),
    show_table: z.boolean(),
  }),
  z.object({
    kind: z.literal("plot"),
    caption: label,
    x_axis: axis,
    y_axis: axis,
    series: z
      .array(
        z.object({
          name: label,
          points: z.array(z.tuple([finite, finite])).min(2),
        }),
      )
      .min(1),
    legend: z.enum(["below", "top_left", "top_right"]).optional(),
  }),
])
// Keep the public union compact in generated declarations; the constructors above
// are checked against the independent Circuit JSON types.
expectTypesMatch<DatasheetContent, z.output<typeof content>>(true)
export const datasheet_content: z.ZodType<
  DatasheetContent,
  z.ZodTypeDef,
  z.input<typeof content>
> = content

const block = z
  .object({
    type: z.literal("datasheet_block"),
    datasheet_block_id: label,
    datasheet_document_id: label,
    parent_datasheet_block_id: label.optional(),
    order: index,
    name: label.optional(),
    number: label.optional(),
    content: datasheet_content,
  })
  .refine((b) => b.parent_datasheet_block_id !== b.datasheet_block_id, {
    path: ["parent_datasheet_block_id"],
    message: "A block cannot parent itself",
  })
expectTypesMatch<DatasheetBlock, z.output<typeof block>>(true)
export type DatasheetBlockInput = z.input<typeof block>
export const datasheet_block: z.ZodType<
  DatasheetBlock,
  z.ZodTypeDef,
  DatasheetBlockInput
> = block
