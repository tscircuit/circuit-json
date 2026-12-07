import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_child_fields, datasheet_label as label } from "./common"

export const datasheet_block_plot_series = datasheet_child_fields
  .extend({
    type: z.literal("datasheet_block_plot_series"),
    datasheet_block_plot_series_id: getZodPrefixedIdWithDefault(
      "datasheet_block_plot_series",
    ).pipe(label),
    name: label,
    x_values: z.array(z.number().finite()).min(2),
    y_values: z.array(z.number().finite()).min(2),
  })
  .refine(
    (series) => series.x_values.length === series.y_values.length,
    "Supply one Y value per X value",
  )
  .describe(
    "One named curve. Values at matching array indices form one sample.",
  )

export type DatasheetBlockPlotSeries = z.infer<
  typeof datasheet_block_plot_series
>
export type DatasheetBlockPlotSeriesInput = z.input<
  typeof datasheet_block_plot_series
>
