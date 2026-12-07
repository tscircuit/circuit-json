import { z } from "zod"
import { datasheet_block_page } from "./datasheet_block_page"
import { datasheet_block_region } from "./datasheet_block_region"
import { datasheet_block_columns } from "./datasheet_block_columns"
import { datasheet_block_group } from "./datasheet_block_group"
import { datasheet_block_section } from "./datasheet_block_section"
import { datasheet_block_header } from "./datasheet_block_header"
import { datasheet_block_contents } from "./datasheet_block_contents"
import { datasheet_block_paragraph } from "./datasheet_block_paragraph"
import { datasheet_block_code } from "./datasheet_block_code"
import { datasheet_block_list } from "./datasheet_block_list"
import { datasheet_block_links } from "./datasheet_block_links"
import { datasheet_block_equation } from "./datasheet_block_equation"
import { datasheet_block_table } from "./datasheet_block_table"
import { datasheet_block_image } from "./datasheet_block_image"
import { datasheet_block_schematic } from "./datasheet_block_schematic"
import { datasheet_block_pinout } from "./datasheet_block_pinout"
import { datasheet_block_plot } from "./datasheet_block_plot"
import { datasheet_block_contents_entry } from "./datasheet_block_contents_entry"
import { datasheet_block_text_run } from "./datasheet_block_text_run"
import { datasheet_block_list_item } from "./datasheet_block_list_item"
import { datasheet_block_link } from "./datasheet_block_link"
import { datasheet_block_table_row } from "./datasheet_block_table_row"
import { datasheet_block_table_column_group } from "./datasheet_block_table_column_group"
import { datasheet_block_pin } from "./datasheet_block_pin"
import { datasheet_block_plot_series } from "./datasheet_block_plot_series"
import { datasheet_block_schematic_element } from "./datasheet_block_schematic_element"

const blocks = z.union([
  datasheet_block_page,
  datasheet_block_region,
  datasheet_block_columns,
  datasheet_block_group,
  datasheet_block_section,
  datasheet_block_header,
  datasheet_block_contents,
  datasheet_block_paragraph,
  datasheet_block_code,
  datasheet_block_list,
  datasheet_block_links,
  datasheet_block_equation,
  datasheet_block_table,
  datasheet_block_image,
  datasheet_block_schematic,
  datasheet_block_pinout,
  datasheet_block_plot,
  datasheet_block_contents_entry,
  datasheet_block_text_run,
  datasheet_block_list_item,
  datasheet_block_link,
  datasheet_block_table_row,
  datasheet_block_table_column_group,
  datasheet_block_pin,
  datasheet_block_plot_series,
  datasheet_block_schematic_element,
])

export type DatasheetBlock = z.infer<typeof blocks>
export type DatasheetBlockInput = z.input<typeof blocks>
export type AnyDatasheetBlockSchema = z.ZodType<
  DatasheetBlock,
  z.ZodTypeDef,
  DatasheetBlockInput
>
export const any_datasheet_block: AnyDatasheetBlockSchema = blocks
