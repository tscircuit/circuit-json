import { z } from "zod"

export const datasheet_label = z.string().trim().min(1)
export const datasheet_web_url = z
  .string()
  .url()
  .regex(/^https?:\/\//i)
