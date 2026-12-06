import { z } from "zod"
import * as cad from "./cad"
import { datasheet_document, datasheet_block } from "./datasheet"
import * as drawings from "./drawing"
import * as pcb from "./pcb"
import * as sch from "./schematic"
import * as sim from "./simulation"
import * as src from "./source"
import * as system_block from "./system_block"
import {
  expectStringUnionsMatch,
  expectTypesMatch,
} from "./utils/expect-types-match"

const circuitElementSchemas = [
  system_block.system_block_page,
  system_block.system_block_group,
  system_block.system_block_component,
  system_block.system_block_connection,
  pcb.pcb_quote_estimate,
  drawings.drawing_assembly_stage,
  drawings.drawing_part_label,
  drawings.drawing_page_note,
  drawings.drawing_page,
  drawings.drawing_page_title_block,
  drawings.drawing_part_view,
  drawings.drawing_explosion_view,
  drawings.drawing_dimension_line,
  drawings.drawing_wiring_harness_view,
  drawings.drawing_table,
  drawings.drawing_table_cell,
  drawings.drawing_balloon,
  src.source_runtime_error,
  // TODO source_config
  // TODO pcb_config
  // TODO schematic_config
  // TODO schematic_group
  src.source_datasheet,
  src.source_trace,
  src.source_bus,
  src.source_port,
  src.source_component_internal_connection,
  src.any_source_component,
  src.source_net,
  src.source_group,
  src.source_simple_chip,
  src.source_simple_capacitor,
  src.source_simple_diode,
  src.source_simple_led,
  src.source_simple_resistor,
  src.source_simple_power_source,
  src.source_simple_battery,
  src.source_simple_inductor,
  src.source_simple_pin_header,
  src.source_simple_pinout,
  src.source_simple_resonator,
  src.source_simple_switch,
  src.source_simple_transistor,
  src.source_simple_test_point,
  src.source_simple_mosfet,
  src.source_simple_op_amp,
  src.source_simple_potentiometer,
  src.source_simple_push_button,
  src.source_pcb_ground_plane,
  src.source_manually_placed_via,
  src.source_laser_engraving_text,
  src.source_board,
  src.source_project_metadata,
  src.source_invalid_component_property_error,
  src.source_trace_not_connected_error,
  src.source_pin_missing_trace_warning,
  src.source_unnamed_trace_warning,
  src.source_confusing_net_name_warning,
  src.source_missing_manufacturer_part_number_warning,
  src.source_component_availability_warning,
  src.source_refdes_convention_warning,
  src.source_no_power_pin_defined_warning,
  src.source_no_ground_pin_defined_warning,
  src.source_component_pins_underspecified_warning,
  src.source_pin_must_be_connected_error,
  src.unknown_error_finding_part,
  src.source_part_not_found_warning,
  src.source_i2c_misconfigured_error,
  src.source_component_misconfigured_error,
  src.source_ambiguous_port_reference,
  pcb.pcb_component,
  pcb.pcb_debug_object,
  pcb.pcb_hole,
  pcb.pcb_missing_footprint_error,
  pcb.external_footprint_load_error,
  pcb.circuit_json_footprint_load_error,
  pcb.pcb_manual_edit_conflict_warning,
  pcb.pcb_connector_not_in_accessible_orientation_warning,
  pcb.pcb_component_missing_courtyard_warning,
  pcb.supplier_footprint_mismatch_warning,
  pcb.pcb_fabricator_extra_charge_warning,
  pcb.pcb_plated_hole,
  pcb.pcb_keepout,
  pcb.pcb_keepout_overlap_warning,
  pcb.pcb_port,
  pcb.pcb_net,
  pcb.pcb_text,
  pcb.pcb_trace,
  pcb.pcb_trace_warning,
  pcb.pcb_trace_style_warning,
  pcb.pcb_copper_pour_isolated_warning,
  pcb.pcb_trace_too_long_warning,
  pcb.pcb_trace_too_long_error,
  pcb.pcb_bus_length_skew_error,
  pcb.pcb_differential_pair_phase_skew,
  pcb.pcb_trace_too_many_vias_warning,
  pcb.pcb_via,
  pcb.pcb_smtpad,
  pcb.pcb_solder_paste,
  pcb.pcb_soldermask_opening,
  pcb.pcb_board,
  pcb.pcb_stackup,
  pcb.pcb_bend,
  pcb.pcb_stiffener,
  pcb.pcb_panel,
  pcb.pcb_group,
  pcb.pcb_trace_hint,
  pcb.pcb_silkscreen_line,
  pcb.pcb_silkscreen_path,
  pcb.pcb_silkscreen_text,
  pcb.pcb_silkscreen_pill,
  pcb.pcb_copper_text,
  pcb.pcb_silkscreen_rect,
  pcb.pcb_silkscreen_circle,
  pcb.pcb_silkscreen_oval,
  pcb.pcb_silkscreen_graphic,
  pcb.pcb_bus_routing_constraint_error,
  pcb.pcb_bus_routing_constraint_warning,
  pcb.pcb_trace_error,
  pcb.pcb_trace_missing_error,
  pcb.pcb_placement_error,
  pcb.pcb_packing_error,
  pcb.pcb_panelization_placement_error,
  pcb.pcb_port_not_matched_error,
  pcb.pcb_port_not_connected_error,
  pcb.pcb_via_clearance_error,
  pcb.pcb_via_trace_clearance_error,
  pcb.pcb_pad_pad_clearance_error,
  pcb.pcb_pad_trace_clearance_error,
  pcb.pcb_fabrication_note_path,
  pcb.pcb_fabrication_note_text,
  pcb.pcb_fabrication_note_rect,
  pcb.pcb_fabrication_note_dimension,
  pcb.pcb_note_text,
  pcb.pcb_note_rect,
  pcb.pcb_note_path,
  pcb.pcb_note_line,
  pcb.pcb_note_dimension,
  pcb.pcb_autorouting_error,
  pcb.pcb_preflight_routing_error,
  pcb.pcb_footprint_overlap_error,
  pcb.pcb_courtyard_overlap_error,
  pcb.pcb_breakout_point,
  pcb.pcb_cutout,
  pcb.pcb_ground_plane,
  pcb.pcb_ground_plane_region,
  pcb.pcb_thermal_spoke,
  pcb.pcb_copper_pour,
  pcb.pcb_component_outside_board_error,
  pcb.pcb_component_not_on_board_edge_error,
  pcb.pcb_component_invalid_layer_error,
  pcb.pcb_courtyard_rect,
  pcb.pcb_courtyard_outline,
  pcb.pcb_courtyard_polygon,
  pcb.pcb_courtyard_circle,
  pcb.pcb_courtyard_pill,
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
  sch.schematic_error,
  sch.schematic_layout_error,
  sch.schematic_net_label,
  sch.schematic_debug_object,
  sch.schematic_voltage_probe,
  sch.schematic_manual_edit_conflict_warning,
  sch.schematic_component_overlap_warning,
  sch.schematic_component_styling_warning,
  sch.schematic_sheet_styling_warning,
  sch.schematic_missing_sheet_warning,
  sch.schematic_element_outside_sheet_warning,
  sch.schematic_graphic,
  sch.schematic_group,
  sch.schematic_sheet,
  sch.schematic_table,
  sch.schematic_table_cell,
  cad.cad_component,
  cad.cad_assembly_bom_item,
  cad.cad_explosion_stage,
  cad.cad_explosion_move,
  cad.cad_cable,
  cad.cad_cable_wire,
  cad.cad_reference_surface,
  cad.cad_sticker,
  cad.cad_collision_error,
  cad.cad_explosion_collision_error,
  cad.cad_explosion_collision_check_warning,
  cad.cad_laser_engraving_text,
  sim.simulation_voltage_source,
  sim.simulation_current_source,
  sim.simulation_experiment,
  sim.simulation_ibis_model,
  sim.simulation_eye_diagram,
  sim.simulation_pcb_transient_channel_simulation,
  sim.simulation_pcb_driver_receiver_channel,
  sim.simulation_signal_waveform_result,
  sim.simulation_pcb_transient_channel_result,
  sim.simulation_return_current_excitation,
  sim.simulation_pcb_return_current_result,
  sim.simulation_pcb_return_current_field,
  sim.simulation_pcb_return_current_heatmap,
  sim.simulation_pcb_return_current_marker,
  sim.simulation_transient_voltage_graph,
  sim.simulation_transient_current_graph,
  sim.simulation_dc_operating_point_voltage,
  sim.simulation_dc_operating_point_current,
  sim.simulation_dc_sweep_voltage_graph,
  sim.simulation_dc_sweep_current_graph,
  sim.simulation_ac_sweep_voltage_graph,
  sim.simulation_ac_sweep_current_graph,
  sim.simulation_parameter_sweep,
  sim.simulation_switch,
  sim.simulation_voltage_probe,
  sim.simulation_current_probe,
  sim.simulation_oscilloscope_trace,
  sim.simulation_unknown_experiment_error,
  sim.simulation_op_amp,
  sim.simulation_spice_subcircuit,
] as const

type CircuitElementSchemas = [
  ...typeof circuitElementSchemas,
  typeof datasheet_document,
  typeof datasheet_block,
]
export const any_circuit_element: z.ZodUnion<CircuitElementSchemas> = z.union([
  ...circuitElementSchemas,
  datasheet_document,
  datasheet_block,
])

/**
 * @deprecated use any_circuit_element instead
 */
export const any_soup_element: typeof any_circuit_element = any_circuit_element

export type AnyCircuitElement = z.infer<typeof any_circuit_element>
export type AnyCircuitElementInput = z.input<typeof any_circuit_element>
/**
 * @deprecated use AnyCircuitElement instead
 */
export type AnySoupElement = AnyCircuitElement

/**
 * @deprecated use AnyCircuitElementInput instead
 */
export type AnySoupElementInput = AnyCircuitElementInput

/**
 * Type representing a complete Circuit JSON document, which is an array of circuit elements.
 * This is the primary type used when working with circuit-json files or API responses.
 */
export type CircuitJson = AnyCircuitElement[]

// ------------------- SAFETY CHECKS -------------------

// SAFETY CHECK: Every element has a type
expectTypesMatch<
  AnyCircuitElement extends { type: string } ? AnyCircuitElement : never,
  AnyCircuitElement
>(true)

// SAFETY CHECK: Every element has an id with the key name `${type}_id`
type FindMissingId<T extends AnyCircuitElement> = T extends {
  type: infer U extends string
}
  ? T extends { [K in `${U}_id`]: infer V }
    ? V extends string
      ? never
      : `${U} DOES NOT HAVE AN ${U}_id PROPERTY`
    : `${U} DOES NOT HAVE AN ${U}_id PROPERTY`
  : never

expectStringUnionsMatch<
  FindMissingId<AnyCircuitElement>,
  // EXCEPTIONS TO THE RULE
  // THIS IS FOR LEGACY REASONS, DO NOT ADD MORE EXCEPTIONS
  | "source_project_metadata DOES NOT HAVE AN source_project_metadata_id PROPERTY"
  | "pcb_port_not_matched_error DOES NOT HAVE AN pcb_port_not_matched_error_id PROPERTY"
  | "pcb_autorouting_error DOES NOT HAVE AN pcb_autorouting_error_id PROPERTY"
  | "pcb_footprint_overlap_error DOES NOT HAVE AN pcb_footprint_overlap_error_id PROPERTY"
  | "pcb_courtyard_overlap_error DOES NOT HAVE AN pcb_courtyard_overlap_error_id PROPERTY"
  | "pcb_via_clearance_error DOES NOT HAVE AN pcb_via_clearance_error_id PROPERTY"
  | "schematic_debug_object DOES NOT HAVE AN schematic_debug_object_id PROPERTY"
  | "schematic_box DOES NOT HAVE AN schematic_box_id PROPERTY"
>(true)
