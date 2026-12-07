import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { expectTypesMatch } from "../utils/expect-types-match"
import { datasheet_label } from "./common"
import {
  datasheet_content,
  type DatasheetContent,
} from "./properties/datasheet_content"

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

export const datasheet_block = z
  .object({
    type: z.literal("datasheet_block"),
    datasheet_block_id:
      getZodPrefixedIdWithDefault("datasheet_block").pipe(datasheet_label),
    datasheet_document_id: datasheet_label,
    parent_datasheet_block_id: datasheet_label.optional(),
    order: z.number().int().nonnegative(),
    name: datasheet_label.optional(),
    number: datasheet_label.optional(),
    content: datasheet_content,
  })
  .refine((b) => b.parent_datasheet_block_id !== b.datasheet_block_id, {
    path: ["parent_datasheet_block_id"],
    message: "A block cannot parent itself",
  })
  .describe(
    "An ordered section, paragraph, table or figure in an authored datasheet.",
  )

export type DatasheetBlockInput = z.input<typeof datasheet_block>
expectTypesMatch<DatasheetBlock, z.infer<typeof datasheet_block>>(true)
