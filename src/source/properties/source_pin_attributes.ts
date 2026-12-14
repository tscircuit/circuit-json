import { z } from "zod"
import { expectTypesMatch } from "src/utils/expect-types-match"
import { capacitance, parseAndConvertSiUnit, voltage } from "src/units"

// Require a complete scalar before the shared unit parser can normalize it.
// Ranges and prose cannot be represented by the scalar voltage fields.
const pin_voltage: z.ZodType<number, z.ZodTypeDef, number | string> = z
  .union([
    z.number(),
    z
      .string()
      .trim()
      .regex(
        /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?\s*(?:[fpnumkKMGTµμ]?V?|V)?$/,
        "Expected a scalar voltage, optionally with SI units",
      ),
  ])
  .pipe(voltage)
  .pipe(z.number().finite())

// Hard bounds require one complete quantity, never a range or a different unit.
const pin_capacitance_pattern =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*([fpnuµμmkMGT]?F)?$/
const pin_capacitance: z.ZodType<number, z.ZodTypeDef, number | string> = z
  .union([
    z.number(),
    z
      .string()
      .trim()
      .regex(
        pin_capacitance_pattern,
        "Expected a scalar capacitance, optionally with an F unit",
      )
      .transform((capacitanceText) => {
        const [, magnitude, unit = "F"] =
          pin_capacitance_pattern.exec(capacitanceText)!
        // Parse the complete magnitude ourselves: older unit parsers truncate
        // exponents and do not recognize both Unicode micro characters.
        const scale = parseAndConvertSiUnit(
          `1${unit.replace("µ", "u").replace("μ", "u")}`,
          "F",
        ).value!
        return Number(magnitude) * scale
      }),
  ])
  .pipe(capacitance)
  .pipe(z.number().finite().positive())

export const firmware_control_mode = z.enum([
  "firmware_controlled",
  "firmware_shutdown",
  "fixed_high",
  "fixed_low",
  "external",
])
export type FirmwareControlMode = z.infer<typeof firmware_control_mode>

export const source_pin_attributes = z.object({
  is_input: z.boolean().optional(),
  is_output: z.boolean().optional(),
  is_bidirectional: z.boolean().optional(),
  is_passive: z.boolean().optional(),
  can_use_tri_state: z.boolean().optional(),
  is_using_tri_state: z.boolean().optional(),
  can_use_open_collector: z.boolean().optional(),
  is_using_open_collector: z.boolean().optional(),
  can_use_open_emitter: z.boolean().optional(),
  is_using_open_emitter: z.boolean().optional(),
  is_gpio: z.boolean().optional(),
  /** This control pin needs an explicit firmware/hardware control decision. */
  is_software_control: z.boolean().optional(),
  firmware_control_mode: firmware_control_mode.optional(),
  /** Local pin names or physical pin numbers whose supply this control switches. */
  controlled_power_pins: z.array(z.string().min(1)).optional(),
  /** Required support hardware for this pin or its selected peripheral mode. */
  requires_decoupling_capacitor: z.boolean().optional(),
  /** Local return pin; omission uses this component's explicitly marked ground pins. */
  decoupling_ground_pin: z.string().min(1).optional(),
  min_decoupling_capacitance: pin_capacitance.optional(),
  max_decoupling_capacitance: pin_capacitance.optional(),
  highlight_color: z.string().optional(),
  must_be_connected: z.boolean().optional(),
  provides_power: z.boolean().optional(),
  requires_power: z.boolean().optional(),
  provides_ground: z.boolean().optional(),
  requires_ground: z.boolean().optional(),
  provides_voltage: pin_voltage.optional(),
  requires_voltage: pin_voltage.optional(),
  required_voltage_tolerance: z.number().finite().min(0).max(1).optional(),
  do_not_connect: z.boolean().optional(),
  include_in_board_pinout: z.boolean().optional(),
  can_use_internal_pullup: z.boolean().optional(),
  is_using_internal_pullup: z.boolean().optional(),
  needs_external_pullup: z.boolean().optional(),
  can_use_internal_pulldown: z.boolean().optional(),
  is_using_internal_pulldown: z.boolean().optional(),
  needs_external_pulldown: z.boolean().optional(),
  can_use_open_drain: z.boolean().optional(),
  is_using_open_drain: z.boolean().optional(),
  can_use_push_pull: z.boolean().optional(),
  is_using_push_pull: z.boolean().optional(),
  should_have_decoupling_capacitor: z.boolean().optional(),
  recommended_decoupling_capacitor_capacitance: z
    .union([z.string(), z.number()])
    .optional(),
  is_configured_for_i2c_sda: z.boolean().optional(),
  is_configured_for_i2c_scl: z.boolean().optional(),
  is_configured_for_spi_mosi: z.boolean().optional(),
  is_configured_for_spi_miso: z.boolean().optional(),
  is_configured_for_spi_sck: z.boolean().optional(),
  is_configured_for_spi_cs: z.boolean().optional(),
  is_configured_for_uart_tx: z.boolean().optional(),
  is_configured_for_uart_rx: z.boolean().optional(),
  supports_i2c_sda: z.boolean().optional(),
  supports_i2c_scl: z.boolean().optional(),
  supports_spi_mosi: z.boolean().optional(),
  supports_spi_miso: z.boolean().optional(),
  supports_spi_sck: z.boolean().optional(),
  supports_spi_cs: z.boolean().optional(),
  supports_uart_tx: z.boolean().optional(),
  supports_uart_rx: z.boolean().optional(),
})

type InferredSourcePinAttributes = z.infer<typeof source_pin_attributes>
export type SourcePinAttributesInput = z.input<typeof source_pin_attributes>

export interface SourcePinAttributes {
  is_input?: boolean
  is_output?: boolean
  is_bidirectional?: boolean
  is_passive?: boolean
  can_use_tri_state?: boolean
  is_using_tri_state?: boolean
  can_use_open_collector?: boolean
  is_using_open_collector?: boolean
  can_use_open_emitter?: boolean
  is_using_open_emitter?: boolean
  is_gpio?: boolean
  is_software_control?: boolean
  firmware_control_mode?: FirmwareControlMode
  controlled_power_pins?: string[]
  requires_decoupling_capacitor?: boolean
  decoupling_ground_pin?: string
  min_decoupling_capacitance?: number
  max_decoupling_capacitance?: number
  highlight_color?: string
  must_be_connected?: boolean
  provides_power?: boolean
  requires_power?: boolean
  provides_ground?: boolean
  requires_ground?: boolean
  provides_voltage?: number
  requires_voltage?: number
  /** Allowed relative deviation from requires_voltage, e.g. 0.05 for ±5%. */
  required_voltage_tolerance?: number
  do_not_connect?: boolean
  include_in_board_pinout?: boolean
  can_use_internal_pullup?: boolean
  is_using_internal_pullup?: boolean
  needs_external_pullup?: boolean
  can_use_internal_pulldown?: boolean
  is_using_internal_pulldown?: boolean
  needs_external_pulldown?: boolean
  can_use_open_drain?: boolean
  is_using_open_drain?: boolean
  can_use_push_pull?: boolean
  is_using_push_pull?: boolean
  should_have_decoupling_capacitor?: boolean
  recommended_decoupling_capacitor_capacitance?: string | number
  is_configured_for_i2c_sda?: boolean
  is_configured_for_i2c_scl?: boolean
  is_configured_for_spi_mosi?: boolean
  is_configured_for_spi_miso?: boolean
  is_configured_for_spi_sck?: boolean
  is_configured_for_spi_cs?: boolean
  is_configured_for_uart_tx?: boolean
  is_configured_for_uart_rx?: boolean
  supports_i2c_sda?: boolean
  supports_i2c_scl?: boolean
  supports_spi_mosi?: boolean
  supports_spi_miso?: boolean
  supports_spi_sck?: boolean
  supports_spi_cs?: boolean
  supports_uart_tx?: boolean
  supports_uart_rx?: boolean
}

expectTypesMatch<SourcePinAttributes, InferredSourcePinAttributes>(true)
