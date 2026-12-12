import { type BaseTscircuitUnit, parseAndConvertSiUnit } from "format-si-unit"
import { z } from "zod"

const UNITLESS_NUMBER_PATTERN =
  /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/

const STANDARD_SCALAR_SI_INPUT_PATTERN =
  /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?(?:\s*[^\d\s.,+-][^\d\s,]*)?$/

const RKM_SCALAR_SI_INPUT_PATTERN =
  /^[+-]?\d*[TGMKkmµμunpfRrΩVvAaHhF]\d+(?:\s*[a-zA-ZΩµμ]+)?$/

const TRAILING_OHM_R_PATTERN =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?\s*[TGMKkmµunpf]?)[Rr]$/

const SINGLE_PREFIX_SI_UNIT_PATTERN =
  /^[TGMKkmµμunpf]?(?:Hz|g|Ω|R|r|ohm|Ohm|V|A|F|H|l|L|deg|rad|s|m)$/

const SPICE_MEG_UNIT_PATTERN =
  /^(?:[mM][eE][gG])(?:Ω|[oO][hH][mM]|R|r|F|H|Hz|V|A)$/

const KNOWN_EXACT_UNITS = new Set([
  "milliohm",
  "megohm",
  "Megohm",
  "ma",
  "ml",
  "mL",
  "cm",
  "dm",
  "in",
  "ft",
  "IN",
  "FT",
  "yd",
  "mi",
  "mil",
])

export type SiUnitParserFn = (
  raw: string,
  unitOfValue?: BaseTscircuitUnit,
) => {
  parsedUnit: string | null
  unitOfValue: BaseTscircuitUnit | null
  value: number | null
}

export type SiUnitSchemaOptions = {
  expectedUnit: BaseTscircuitUnit
  barePrefixUnit?: BaseTscircuitUnit
  unitLabel: string
  precisionDigits?: number
  errorMessage?: string
  unitParser?: SiUnitParserFn
}

export function createSiUnitSchema(options: SiUnitSchemaOptions) {
  const {
    expectedUnit,
    barePrefixUnit,
    unitLabel,
    precisionDigits,
    errorMessage,
    unitParser = parseAndConvertSiUnit,
  } = options

  let supportsRkm = false
  try {
    supportsRkm = unitParser("4k7", "Ω").value === 4700
  } catch {
    supportsRkm = false
  }

  return z
    .string()
    .or(z.number())
    .transform((rawInput, context) => {
      if (typeof rawInput === "number") {
        if (Number.isFinite(rawInput)) {
          return precisionDigits !== undefined
            ? Number.parseFloat(rawInput.toPrecision(precisionDigits))
            : rawInput
        }
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            errorMessage ??
            `Expected a finite ${unitLabel} value, received ${rawInput}`,
        })
        return z.NEVER
      }

      const trimmedInput = rawInput.trim()
      if (UNITLESS_NUMBER_PATTERN.test(trimmedInput)) {
        const parsedNumber = Number(trimmedInput)
        if (Number.isFinite(parsedNumber)) {
          return precisionDigits !== undefined
            ? Number.parseFloat(parsedNumber.toPrecision(precisionDigits))
            : parsedNumber
        }
      } else if (
        trimmedInput !== "" &&
        (STANDARD_SCALAR_SI_INPUT_PATTERN.test(trimmedInput) ||
          (supportsRkm && RKM_SCALAR_SI_INPUT_PATTERN.test(trimmedInput)))
      ) {
        try {
          const muNormalized = trimmedInput.replaceAll("μ", "µ")
          const trailingRMatch =
            expectedUnit === "Ω" && !supportsRkm
              ? muNormalized.match(TRAILING_OHM_R_PATTERN)
              : null
          const normalizedInput = trailingRMatch
            ? `${trailingRMatch[1]}Ω`
            : muNormalized

          const parsedResult = unitParser(normalizedInput, barePrefixUnit)
          const parsedUnit = parsedResult.parsedUnit
          const isAllowedParsedUnit =
            parsedUnit === null ||
            KNOWN_EXACT_UNITS.has(parsedUnit) ||
            SINGLE_PREFIX_SI_UNIT_PATTERN.test(parsedUnit) ||
            (supportsRkm && SPICE_MEG_UNIT_PATTERN.test(parsedUnit))

          if (
            isAllowedParsedUnit &&
            (parsedResult.unitOfValue === null ||
              parsedResult.unitOfValue === expectedUnit) &&
            parsedResult.value !== null &&
            Number.isFinite(parsedResult.value)
          ) {
            return precisionDigits !== undefined
              ? Number.parseFloat(
                  parsedResult.value.toPrecision(precisionDigits),
                )
              : parsedResult.value
          }
        } catch {
          // Invalid unit inputs are reported as Zod validation issues below.
        }
      }

      context.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          errorMessage ??
          `Expected a valid ${unitLabel} value, received "${rawInput}"`,
      })
      return z.NEVER
    })
}
