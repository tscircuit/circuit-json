import {
  parseAndConvertSiUnit as upstreamParseAndConvertSiUnit,
  type BaseTscircuitUnit,
} from "format-si-unit"
import { z } from "zod"
export type { BaseTscircuitUnit } from "format-si-unit"

const STRICT_NUMERIC_RE = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/

const RKM_SI_PREFIX_RE =
  /^([+-]?\d*)([fpnuµμmkKMGT])(\d+)\s*(Ω|ohms?|Ohm|F|H|V|A|Hz|s|g|m)?$/

// Lowercase `f` is deliberately excluded: it is the femto SI prefix (handled by
// RKM_SI_PREFIX_RE), so `4f7` means 4.7 fF. Only uppercase `F` is a farad radix.
const RKM_UNITY_RADIX_RE = /^([+-]?\d*)([RrΩVvFHhAa])(\d+)$/

const TRAILING_OHM_R_RE = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*[Rr]$/

const SPICE_MEG_RE =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*meg(ohms?|Ω|hz|v|a|f|h)?$/i

const UNITY_RADIX_UNIT_MAP: Record<string, string> = {
  r: "Ω",
  R: "Ω",
  Ω: "Ω",
  v: "V",
  V: "V",
  F: "F",
  h: "H",
  H: "H",
  a: "A",
  A: "A",
}

const SPICE_SUFFIX_MAP: Record<string, string> = {
  ohm: "ohm",
  ohms: "ohm",
  Ω: "Ω",
  hz: "Hz",
  v: "V",
  a: "A",
  f: "F",
  h: "H",
}

function normalizeElectronicUnitInput(raw: string): string {
  const trimmed = raw.trim()
  if (trimmed === "") return raw

  const spiceMatch = trimmed.match(SPICE_MEG_RE)
  if (spiceMatch) {
    const num = spiceMatch[1]!
    const rawSuffix = spiceMatch[2]
    const canonicalSuffix = rawSuffix
      ? (SPICE_SUFFIX_MAP[rawSuffix.toLowerCase()] ?? rawSuffix)
      : ""
    return `${num}M${canonicalSuffix}`
  }

  const unityRadixMatch = trimmed.match(RKM_UNITY_RADIX_RE)
  if (unityRadixMatch) {
    const rawInt = unityRadixMatch[1]!
    const radixChar = unityRadixMatch[2]!
    const frac = unityRadixMatch[3]!
    const intPart =
      rawInt === "" || rawInt === "+" ? "0" : rawInt === "-" ? "-0" : rawInt
    const canonicalUnit = UNITY_RADIX_UNIT_MAP[radixChar]!
    return `${intPart}.${frac}${canonicalUnit}`
  }

  const rkmPrefixMatch = trimmed.match(RKM_SI_PREFIX_RE)
  if (rkmPrefixMatch) {
    const rawInt = rkmPrefixMatch[1]!
    const prefix = rkmPrefixMatch[2]!
    const frac = rkmPrefixMatch[3]!
    const trailingUnit = rkmPrefixMatch[4] ?? ""
    const intPart =
      rawInt === "" || rawInt === "+" ? "0" : rawInt === "-" ? "-0" : rawInt
    return `${intPart}.${frac}${prefix}${trailingUnit}`
  }

  const trailingRMatch = trimmed.match(TRAILING_OHM_R_RE)
  if (trailingRMatch) {
    return `${trailingRMatch[1]}Ω`
  }

  return trimmed
}

function assertNoUnparsedNumericPortion(normalized: string): void {
  if (STRICT_NUMERIC_RE.test(normalized)) return
  const reversed = normalized.split("").reverse().join("")
  const unitReversed = reversed.match(/[^\d\s]+/)?.[0]
  if (!unitReversed) return
  const numberPart = normalized.slice(0, -unitReversed.length).trim()
  if (!STRICT_NUMERIC_RE.test(numberPart)) {
    throw new Error(`Could not parse numeric value from "${normalized}"`)
  }
}

export function parseAndConvertSiUnit(
  v: {
    x: string | number
    y: string | number
  },
  unitOfValue?: BaseTscircuitUnit,
): {
  parsedUnit: string | null
  unitOfValue: BaseTscircuitUnit | null
  value: { x: number; y: number } | null
}
export function parseAndConvertSiUnit(
  v: string | number | undefined | null,
  unitOfValue?: BaseTscircuitUnit,
): {
  parsedUnit: string | null
  unitOfValue: BaseTscircuitUnit | null
  value: number | null
}
export function parseAndConvertSiUnit(
  v:
    | string
    | number
    | undefined
    | null
    | { x: string | number; y: string | number },
  unitOfValue?: BaseTscircuitUnit,
): {
  parsedUnit: string | null
  unitOfValue: BaseTscircuitUnit | null
  value: null | number | { x: number; y: number }
} {
  if (typeof v === "object" && v !== null && "x" in v && "y" in v) {
    const xRes = parseAndConvertSiUnit(v.x, unitOfValue)
    const yRes = parseAndConvertSiUnit(v.y, unitOfValue)
    if (xRes.value === null || yRes.value === null) {
      return { parsedUnit: null, unitOfValue: null, value: null }
    }
    return {
      parsedUnit: xRes.parsedUnit,
      unitOfValue: xRes.unitOfValue,
      value: { x: xRes.value, y: yRes.value },
    }
  }
  if (typeof v === "string" && v.trim() !== "") {
    const normalized = normalizeElectronicUnitInput(v)
    assertNoUnparsedNumericPortion(normalized)
    return upstreamParseAndConvertSiUnit(normalized, unitOfValue)
  }
  return upstreamParseAndConvertSiUnit(v, unitOfValue)
}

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

function createSiUnitSchema(
  expectedUnit: BaseTscircuitUnit | undefined,
  unitDescription: string,
  postTransform?: (val: number) => number,
) {
  return z
    .string()
    .or(z.number())
    .transform((v, context) => {
      if (typeof v === "number") {
        if (Number.isFinite(v)) {
          return postTransform ? postTransform(v) : v
        }
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Expected a finite ${unitDescription} value`,
        })
        return z.NEVER
      }

      try {
        const { value, unitOfValue } = parseAndConvertSiUnit(v, expectedUnit)
        if (
          value !== null &&
          Number.isFinite(value) &&
          (expectedUnit === undefined ||
            unitOfValue === null ||
            unitOfValue === expectedUnit)
        ) {
          return postTransform ? postTransform(value) : value
        }
      } catch {
        // Report unparseable strings as schema validation issues rather than throwing.
      }

      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Expected a valid ${unitDescription} value, received "${v}"`,
      })
      return z.NEVER
    })
}

export const resistance = createSiUnitSchema("Ω", "resistance")

export const capacitance = createSiUnitSchema("F", "capacitance", (value) =>
  Number.parseFloat(value.toPrecision(12)),
)

export const inductance = createSiUnitSchema("H", "inductance")

export const voltage = createSiUnitSchema("V", "voltage")

export const length = createSiUnitSchema("mm", "length")

export const frequency = createSiUnitSchema("Hz", "frequency")

/**
 * Length in meters
 */
export type Length = number
export type Distance = number

export const distance = length

export const current = createSiUnitSchema("A", "current")

export const duration_ms = z
  .string()
  .or(z.number())
  .transform((v, context) => {
    try {
      const { value, unitOfValue } = parseAndConvertSiUnit(v)
      if (
        (unitOfValue === null || unitOfValue === "ms") &&
        Number.isFinite(value)
      ) {
        return value!
      }
    } catch {
      // Report unparseable strings as schema failures rather than throwing.
    }
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Expected a finite number of milliseconds or a time unit",
    })
    return z.NEVER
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
