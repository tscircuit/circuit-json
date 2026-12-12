import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_label, datasheet_web_url } from "./common"
import { expectTypesMatch } from "../utils/expect-types-match"

const schema = z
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
    logo_src: datasheet_label.optional(),
    logo_alt: datasheet_label.optional(),
    logo_href: datasheet_web_url.optional(),
    source_code: datasheet_label.optional(),
    source_edition: datasheet_label.optional(),
    source_url: datasheet_web_url.optional(),
    paper_size: z.enum(["letter", "a4"]),
    section_numbering: z.enum(["decimal", "none"]),
  })
  .refine(
    (d) =>
      (d.logo_src !== undefined) === (d.logo_alt !== undefined) &&
      (!d.logo_href || !!d.logo_src),
    "A logo needs a source and alternate text",
  )
  .refine(
    (d) =>
      [d.source_code, d.source_edition, d.source_url].every(Boolean) ||
      ![d.source_code, d.source_edition, d.source_url].some(Boolean),
    "A source needs its code, edition and URL",
  )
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
  logo_src?: string
  logo_alt?: string
  logo_href?: string
  source_code?: string
  source_edition?: string
  source_url?: string
  paper_size: "letter" | "a4"
  section_numbering: "decimal" | "none"
}

export type DatasheetDocumentInput = z.input<typeof schema>
expectTypesMatch<DatasheetDocument, z.infer<typeof schema>>(true)

export type DatasheetDocumentSchema = z.ZodType<
  DatasheetDocument,
  z.ZodTypeDef,
  DatasheetDocumentInput
>
export const datasheet_document: DatasheetDocumentSchema = schema
