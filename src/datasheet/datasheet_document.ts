import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_label, datasheet_web_url } from "./common"
import { expectTypesMatch } from "../utils/expect-types-match"

export const datasheet_document = z
  .object({
    type: z.literal("datasheet_document"),
    datasheet_document_id:
      getZodPrefixedIdWithDefault("datasheet_document").pipe(datasheet_label),
    name: datasheet_label.optional(),
    part: datasheet_label,
    title: datasheet_label,
    subtitle: datasheet_label.optional(),
    revision: datasheet_label,
    date: z.string().date(),
    author: datasheet_label.optional(),
    logo: z
      .object({
        src: datasheet_label,
        alt: datasheet_label,
        href: datasheet_web_url.optional(),
      })
      .optional(),
    source: z
      .object({
        code: datasheet_label,
        edition: datasheet_label,
        url: datasheet_web_url,
      })
      .optional(),
    paper_size: z.enum(["letter", "a4"]),
    section_numbering: z.enum(["decimal", "none"]),
  })
  .describe(
    "Metadata for an authored datasheet, including its publication date and optional header logo.",
  )

/** A printable document containing ordered datasheet blocks. */
export interface DatasheetDocument {
  type: "datasheet_document"
  datasheet_document_id: string
  name?: string
  part: string
  title: string
  subtitle?: string
  revision: string
  date: string
  author?: string
  logo?: { src: string; alt: string; href?: string }
  source?: { code: string; edition: string; url: string }
  paper_size: "letter" | "a4"
  section_numbering: "decimal" | "none"
}

export type DatasheetDocumentInput = z.input<typeof datasheet_document>
expectTypesMatch<DatasheetDocument, z.infer<typeof datasheet_document>>(true)
