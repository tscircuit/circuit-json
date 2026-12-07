import { z } from "zod"
import * as sch from "../schematic"
import * as src from "../source"

/** A self-contained schematic with local source, pin, net, and drawing IDs. */
export const datasheet_schematic_element = z.union([
  src.source_trace,
  src.source_bus,
  src.source_port,
  src.source_component_internal_connection,
  src.any_source_component,
  src.source_net,
  src.source_group,
  sch.schematic_box,
  sch.schematic_text,
  sch.schematic_line,
  sch.schematic_rect,
  sch.schematic_circle,
  sch.schematic_arc,
  sch.schematic_component,
  sch.schematic_symbol,
  sch.schematic_port,
  sch.schematic_trace,
  sch.schematic_path,
  sch.schematic_net_label,
  sch.schematic_voltage_probe,
  sch.schematic_graphic,
  sch.schematic_group,
  sch.schematic_sheet,
  sch.schematic_table,
  sch.schematic_table_cell,
])
export type DatasheetSchematicElement = z.infer<
  typeof datasheet_schematic_element
>
export type DatasheetSchematicElementInput = z.input<
  typeof datasheet_schematic_element
>
