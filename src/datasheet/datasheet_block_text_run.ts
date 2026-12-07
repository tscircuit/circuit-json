import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import {
  datasheet_child_fields,
  datasheet_label as label,
  datasheet_web_url,
} from "./common"

const run = datasheet_child_fields.extend({
  type: z.literal("datasheet_block_text_run"),
  datasheet_block_text_run_id: getZodPrefixedIdWithDefault(
    "datasheet_block_text_run",
  ).pipe(label),
})

export const datasheet_block_text_run = z
  .discriminatedUnion("format", [
    run.extend({
      format: z.enum(["plain", "strong", "em", "code", "sub", "sup"]),
      text: z.string(),
    }),
    run.extend({
      format: z.literal("link"),
      text: label,
      href: datasheet_web_url,
    }),
    run.extend({
      format: z.literal("ref"),
      text: label,
      target_datasheet_block_id: label,
    }),
  ])
  .describe(
    "One span of text, formatting, a web link, or a reference in an authored paragraph.",
  )

export type DatasheetBlockTextRun = z.infer<typeof datasheet_block_text_run>
export type DatasheetBlockTextRunInput = z.input<
  typeof datasheet_block_text_run
>
