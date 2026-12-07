import { z } from "zod"
import { expectTypesMatch } from "../../utils/expect-types-match"
import { datasheet_label as label, datasheet_web_url } from "../common"
import {
  datasheet_schematic_element,
  type DatasheetSchematicElement,
  type DatasheetSchematicElementInput,
} from "../schematic_elements"
import { datasheet_table, type DatasheetTable } from "./datasheet_table"

export interface DatasheetRegion {
  /** Print points from the top-left corner. X increases rightward and Y downward. */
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

export interface DatasheetImage extends DatasheetFigure {
  kind: "image"
  src: string
}

export interface DatasheetSchematic extends DatasheetFigure {
  kind: "schematic"
  circuit_json: DatasheetSchematicElement[]
  aspect_ratio?: number
  viewport?: { min_x: number; min_y: number; max_x: number; max_y: number }
  label_weight?: "normal" | "bold"
}

export type DatasheetContent =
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
  | DatasheetImage
  | DatasheetSchematic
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

const finite = z.number().finite()
const positive = finite.positive()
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
  datasheet_table,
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
expectTypesMatch<DatasheetContent, z.infer<typeof content>>(true)

/** Embedded circuit elements can use unit strings and omit generated IDs on input. */
export interface DatasheetSchematicInput
  extends Omit<DatasheetSchematic, "circuit_json"> {
  circuit_json: DatasheetSchematicElementInput[]
}

export type DatasheetContentInput =
  | Exclude<DatasheetContent, DatasheetSchematic>
  | DatasheetSchematicInput
expectTypesMatch<DatasheetContentInput, z.input<typeof content>>(true)

export const datasheet_content: z.ZodType<
  DatasheetContent,
  z.ZodTypeDef,
  DatasheetContentInput
> = content
