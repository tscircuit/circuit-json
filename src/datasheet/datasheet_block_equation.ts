import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

export const datasheet_block_equation = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_equation"),
    datasheet_block_equation_id: getZodPrefixedIdWithDefault(
      "datasheet_block_equation",
    ).pipe(label),
    latex: label,
    alt: label,
  })
  .describe("One equation in an authored datasheet.")

export type DatasheetBlockEquation = z.infer<typeof datasheet_block_equation>
export type DatasheetBlockEquationInput = z.input<
  typeof datasheet_block_equation
>
