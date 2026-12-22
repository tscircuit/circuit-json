import { z } from "zod"

const STRICT_DECIMAL_RE = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/

export const duty_cycle = z
  .union([z.string(), z.number()])
  .transform((val) => {
    if (typeof val !== "string") return val
    const trimmed = val.trim()
    if (trimmed.length === 0) return Number.NaN
    const isPercent = trimmed.endsWith("%")
    const numericPart = isPercent ? trimmed.slice(0, -1).trimEnd() : trimmed
    if (!STRICT_DECIMAL_RE.test(numericPart)) return Number.NaN
    const parsed = Number(numericPart)
    return isPercent ? parsed / 100 : parsed
  })
  .pipe(
    z
      .number()
      .finite("Duty cycle must be a finite number")
      .min(0, "Duty cycle must be non-negative")
      .max(1, "Duty cycle cannot be greater than 100%"),
  )
