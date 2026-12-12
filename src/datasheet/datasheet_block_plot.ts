import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

const domain = z
  .tuple([z.number().finite(), z.number().finite()])
  .refine(([lo, hi]) => lo < hi, "Axis bounds must increase")
const ticks = z.array(z.number().finite()).min(2)

function ticksWithinDomain(values: number[], [min, max]: [number, number]) {
  return values.every(
    (value, i) =>
      value >= min && value <= max && (i === 0 || value > values[i - 1]!),
  )
}

export const datasheet_block_plot = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_plot"),
    datasheet_block_plot_id: getZodPrefixedIdWithDefault(
      "datasheet_block_plot",
    ).pipe(label),
    caption: label,
    x_label: label,
    x_domain: domain,
    x_ticks: ticks,
    y_label: label,
    y_domain: domain,
    y_ticks: ticks,
    legend: z.enum(["below", "top_left", "top_right"]).optional(),
  })
  .refine(
    (p) =>
      ticksWithinDomain(p.x_ticks, p.x_domain) &&
      ticksWithinDomain(p.y_ticks, p.y_domain),
    "Ticks must increase within each axis domain",
  )
  .describe(
    "A Cartesian plot with resolved axes. Curves are stored in datasheet_block_plot_series records.",
  )

export type DatasheetBlockPlot = z.infer<typeof datasheet_block_plot>
export type DatasheetBlockPlotInput = z.input<typeof datasheet_block_plot>
