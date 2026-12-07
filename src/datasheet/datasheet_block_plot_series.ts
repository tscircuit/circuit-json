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
    points: z.array(z.tuple([z.number().finite(), z.number().finite()])).min(2),
  })
  .describe("One named curve of ordered [x, y] samples.")

export type DatasheetBlockPlotSeries = z.infer<
  typeof datasheet_block_plot_series
>
export type DatasheetBlockPlotSeriesInput = z.input<
  typeof datasheet_block_plot_series
>
