import { z } from "zod"

export const datasheet_label = z.string().trim().min(1)
export const datasheet_web_url = z
  .string()
  .url()
  .regex(/^https?:\/\//i)
export const datasheet_block_position = z.object({
  datasheet_document_id: datasheet_label,
  parent_datasheet_block_id: datasheet_label.optional(),
  order: z.number().int().nonnegative(),
})
export const datasheet_block_fields = datasheet_block_position.extend({
  name: datasheet_label.optional(),
  number: datasheet_label.optional(),
})
export const datasheet_child_fields = datasheet_block_position.extend({
  parent_datasheet_block_id: datasheet_label,
})
export const datasheet_figure_fields = {
  alt: datasheet_label,
  caption: datasheet_label.optional(),
  size: z.enum(["compact", "regular", "wide"]),
}
