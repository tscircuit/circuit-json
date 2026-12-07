import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

export const datasheet_block_section = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_section"),
    datasheet_block_section_id: getZodPrefixedIdWithDefault(
      "datasheet_block_section",
    ).pipe(label),
    title: label,
    level: z.number().int().min(1).max(5),
    start: z.enum(["flow", "page"]),
    subtitle: label.optional(),
    layout: z.enum(["packaging", "outline"]).optional(),
  })
  .describe("One section in an authored datasheet.")

export type DatasheetBlockSection = z.infer<typeof datasheet_block_section>
export type DatasheetBlockSectionInput = z.input<typeof datasheet_block_section>
