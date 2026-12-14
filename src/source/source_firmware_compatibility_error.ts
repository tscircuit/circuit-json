import { z } from "zod"
import {
  base_circuit_json_error,
  type BaseCircuitJsonError,
} from "src/base_circuit_json_error"
import { getZodPrefixedIdWithDefault } from "src/common"
import { expectTypesMatch } from "src/utils/expect-types-match"

export const firmware_compatibility_rule = z.enum([
  "control_mode_unspecified",
  "control_connection_invalid",
  "controller_power_removed",
  "required_capacitor_missing",
  "decoupling_capacitance_out_of_range",
  "configuration_incomplete",
])
export type FirmwareCompatibilityRule = z.infer<
  typeof firmware_compatibility_rule
>

export const source_firmware_compatibility_error = base_circuit_json_error
  .extend({
    type: z.literal("source_firmware_compatibility_error"),
    source_firmware_compatibility_error_id: getZodPrefixedIdWithDefault(
      "source_firmware_compatibility_error",
    ),
    error_type: z
      .literal("source_firmware_compatibility_error")
      .default("source_firmware_compatibility_error"),
    rule: firmware_compatibility_rule,
    source_component_ids: z.array(z.string()),
    source_port_ids: z.array(z.string()),
  })
  .describe(
    "Required support hardware or a selected firmware pin configuration is incompatible with the circuit",
  )

export interface SourceFirmwareCompatibilityError extends BaseCircuitJsonError {
  type: "source_firmware_compatibility_error"
  source_firmware_compatibility_error_id: string
  error_type: "source_firmware_compatibility_error"
  rule: FirmwareCompatibilityRule
  source_component_ids: string[]
  source_port_ids: string[]
}
export type SourceFirmwareCompatibilityErrorInput = z.input<
  typeof source_firmware_compatibility_error
>
expectTypesMatch<
  SourceFirmwareCompatibilityError,
  z.infer<typeof source_firmware_compatibility_error>
>(true)
