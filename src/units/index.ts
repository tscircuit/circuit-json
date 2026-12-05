import { z } from "zod"
import { createSiUnitSchema } from "./create-si-unit-schema"
export {
  parseAndConvertSiUnit,
  type BaseTscircuitUnit,
} from "format-si-unit"

/**
 * Millimeters on the printed sheet per Circuit JSON schematic drawing unit.
 * A resistor spans 1.1 drawing units between pins, or 10.16 mm on paper.
 * Geometry records without a schematic_length_unit use this legacy scale.
 */
export const MM_PER_SCHEMATIC_UNIT = 10.16 / 1.1

export const LEGACY_SCHEMATIC_LENGTH_UNIT = "9.236363636363636mm"
export type SchematicLengthUnit =
  | "mm"
  | "in"
  | typeof LEGACY_SCHEMATIC_LENGTH_UNIT
export const schematic_length_unit = z.enum([
  "mm",
  "in",
  LEGACY_SCHEMATIC_LENGTH_UNIT,
])

/** Default for newly authored top-level subcircuits. */
export const DEFAULT_SCHEMATIC_LENGTH_UNIT: SchematicLengthUnit =
  LEGACY_SCHEMATIC_LENGTH_UNIT

// // Currently, removing uncommon SI Prefixes for type simplicity.
// export type SIPrefix =
//   // | "y"
//   // | "yocto"
//   // | "z"
//   // | "zepto"
//   // | "atto"
//   // | "a"
//   | "femto"
//   | "f"
//   | "u"
//   | "micro"
//   // | "d"
//   // | "deci"
//   | "c"
//   | "centi"
//   | "m"
//   | "milli"
//   | "k"
//   | "kilo"
//   | "M"
//   | "mega"
// // | "G"
// // | "T"
// // | "P"
// // | "E"
// // | "Z"
// // | "Y"

// export type UnitAbbreviations = {
//   farad: "F"
//   ohm: "Ω"
//   henry: "H"
//   meter: "m"
//   volt: "V"
//   inch: "in"
//   foot: "ft"
// }

// export type Unit = keyof UnitAbbreviations
// export type NumberWithUnit<T extends Unit> =
//   | `${number}${T | UnitAbbreviations[T]}`
//   | `${number} ${T | UnitAbbreviations[T]}`
//   | `${number}${SIPrefix}${T | UnitAbbreviations[T]}`
//   | `${number} ${SIPrefix}${T | UnitAbbreviations[T]}`
// export type NumberWithAnyUnit =
//   | `${number}${UnitOrAbbreviation}`
//   | `${number} ${UnitOrAbbreviation}`
//   | `${number}${SIPrefix}${UnitOrAbbreviation}`
//   | `${number} ${SIPrefix}${UnitOrAbbreviation}`

export const resistance = createSiUnitSchema({
  expectedUnit: "Ω",
  barePrefixUnit: "Ω",
  unitLabel: "resistance",
})

export const capacitance = createSiUnitSchema({
  expectedUnit: "F",
  barePrefixUnit: "F",
  unitLabel: "capacitance",
  precisionDigits: 12,
})

export const inductance = createSiUnitSchema({
  expectedUnit: "H",
  barePrefixUnit: "H",
  unitLabel: "inductance",
})

export const voltage = createSiUnitSchema({
  expectedUnit: "V",
  barePrefixUnit: "V",
  unitLabel: "voltage",
})

export const length = createSiUnitSchema({
  expectedUnit: "mm",
  unitLabel: "length",
})

export const frequency = createSiUnitSchema({
  expectedUnit: "Hz",
  barePrefixUnit: "Hz",
  unitLabel: "frequency",
})

/**
 * Length in meters
 */
export type Length = number
export type Distance = number

export const distance = length

export const current = createSiUnitSchema({
  expectedUnit: "A",
  barePrefixUnit: "A",
  unitLabel: "current",
})

export const duration_ms = createSiUnitSchema({
  expectedUnit: "ms",
  unitLabel: "time",
  errorMessage: "Expected a finite number of milliseconds or a time unit",
})

export const time = duration_ms

export const ms = duration_ms

export const timestamp = z.string().datetime()

/**
 * Rotation is always converted to degrees
 */
export const rotation = z
  .string()
  .or(z.number())
  .transform((arg): number => {
    if (typeof arg === "number") return arg
    if (arg.endsWith("deg")) {
      return Number.parseFloat(arg.split("deg")[0]!)
    }
    if (arg.endsWith("rad")) {
      return (Number.parseFloat(arg.split("rad")[0]!) * 180) / Math.PI
    }
    return Number.parseFloat(arg)
  })

export const battery_capacity = z
  .number()
  .or(z.string().endsWith("mAh"))
  .transform((v) => {
    if (typeof v === "string") {
      const valString = v.replace("mAh", "")
      const num = Number.parseFloat(valString)
      if (Number.isNaN(num)) {
        throw new Error("Invalid capacity")
      }
      return num
    }
    return v
  })
  .describe("Battery capacity in mAh")

export type InputRotation = number | string
export type Rotation = number
