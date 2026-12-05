import { type BaseTscircuitUnit, parseAndConvertSiUnit } from "format-si-unit"
import { z } from "zod"

const UNITLESS_NUMBER_PATTERN =
  /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/

const SCALAR_SI_INPUT_PATTERN =
  /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?(?:\s*[^\d\s.+-][^\s]*)?$/

const SINGLE_PREFIX_SI_UNIT_PATTERN =
  /^[TGMKkmµμunpf]?(?:Hz|g|Ω|ohm|Ohm|V|A|F|H|l|L|deg|rad|s|m)$/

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

export type SiUnitSchemaOptions = {
  expectedUnit: BaseTscircuitUnit
  barePrefixUnit?: BaseTscircuitUnit
  unitLabel: string
  precisionDigits?: number
  errorMessage?: string
}

export function createSiUnitSchema(options: SiUnitSchemaOptions) {
  const {
    expectedUnit,
    barePrefixUnit,
    unitLabel,
    precisionDigits,
    errorMessage,
  } = options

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
        SCALAR_SI_INPUT_PATTERN.test(trimmedInput)
      ) {
        try {
          const normalizedInput = trimmedInput.replaceAll("μ", "µ")
          const parsedResult = parseAndConvertSiUnit(
            normalizedInput,
            barePrefixUnit,
          )
          const parsedUnit = parsedResult.parsedUnit
          const isAllowedParsedUnit =
            parsedUnit === null ||
            KNOWN_EXACT_UNITS.has(parsedUnit) ||
            SINGLE_PREFIX_SI_UNIT_PATTERN.test(parsedUnit)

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
