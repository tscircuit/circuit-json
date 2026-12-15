import { z } from "zod"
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

export const source_firmware_compatibility_warning = z
  .object({
    type: z.literal("source_firmware_compatibility_warning"),
    source_firmware_compatibility_warning_id: getZodPrefixedIdWithDefault(
      "source_firmware_compatibility_warning",
    ),
    warning_type: z
      .literal("source_firmware_compatibility_warning")
      .default("source_firmware_compatibility_warning"),
    rule: firmware_compatibility_rule,
    source_component_ids: z.array(z.string()),
    source_port_ids: z.array(z.string()),
    subcircuit_id: z.string().optional(),
    message: z.string(),
  })
  .describe(
    "Advisory finding about support hardware or a selected firmware pin configuration",
  )

export interface SourceFirmwareCompatibilityWarning {
  type: "source_firmware_compatibility_warning"
  source_firmware_compatibility_warning_id: string
  warning_type: "source_firmware_compatibility_warning"
  rule: FirmwareCompatibilityRule
  source_component_ids: string[]
  source_port_ids: string[]
  subcircuit_id?: string
  message: string
}
export type SourceFirmwareCompatibilityWarningInput = z.input<
  typeof source_firmware_compatibility_warning
>
expectTypesMatch<
  SourceFirmwareCompatibilityWarning,
  z.infer<typeof source_firmware_compatibility_warning>
>(true)
