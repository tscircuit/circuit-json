import { expect, test } from "bun:test"
import { z } from "zod"
import {
  type BaseTscircuitUnit,
  capacitance,
  current,
  distance,
  duration_ms,
  frequency,
  inductance,
  length,
  parseAndConvertSiUnit,
  resistance,
  voltage,
} from "../src/units"
import { createSiUnitSchema } from "../src/units/create-si-unit-schema"

test("unit schemas reject stacked SI prefixes and leftover characters from core#6084", () => {
  expect(resistance.parse("10kΩ")).toBe(10_000)
  expect(resistance.parse("51R")).toBe(51)
  expect(resistance.parse("100R")).toBe(100)
  expect(resistance.parse("27R")).toBe(27)
  expect(resistance.parse("0R")).toBe(0)
  expect(resistance.parse("100r")).toBe(100)
  expect(capacitance.parse("100nF")).toBe(1e-7)
  expect(frequency.parse("16MHz")).toBe(16_000_000)

  for (const invalidResistance of [
    "10kk",
    "10k-",
    "10kΩΩ",
    "10kkΩ",
    "1kMΩ",
    "10k 1%",
    "4k7Ω",
    "4k7",
    "10k2",
    "1,5kΩ",
    "10pF",
    "5V",
    "10mm",
    "",
    "   ",
    "abc",
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ]) {
    expect(resistance.safeParse(invalidResistance).success).toBe(false)
  }

  for (const invalidCapacitance of [
    "1kpF",
    "100nnF",
    "1uuF",
    "10kΩ",
    "10n-",
    "10nn",
  ]) {
    expect(capacitance.safeParse(invalidCapacitance).success).toBe(false)
  }

  for (const invalidFrequency of ["1kMHz", "1kkHz", "16MHzHz", "10kΩ"]) {
    expect(frequency.safeParse(invalidFrequency).success).toBe(false)
  }

  expect(inductance.safeParse("1kpH").success).toBe(false)
  expect(inductance.safeParse("10pF").success).toBe(false)
  expect(voltage.safeParse("1mmV").success).toBe(false)
  expect(voltage.safeParse("3V3").success).toBe(false)
  expect(voltage.safeParse("3V3V").success).toBe(false)
  expect(voltage.safeParse("10mA").success).toBe(false)
  expect(voltage.safeParse("51R").success).toBe(false)
  expect(current.safeParse("1mmA").success).toBe(false)
  expect(current.safeParse("5V").success).toBe(false)
  expect(duration_ms.safeParse("1mms").success).toBe(false)
  expect(length.safeParse("1kmm").success).toBe(false)
  expect(length.safeParse("1mm2").success).toBe(false)
  expect(length.safeParse("1,5mm").success).toBe(false)
  expect(length.safeParse("5min").success).toBe(false)
  expect(length.safeParse("10kΩ").success).toBe(false)
})

test("length preserves bare m as meters while rejecting mismatched units", () => {
  expect(length.parse("10m")).toBe(10_000)
  expect(distance.parse("10mm")).toBe(10)
  expect(distance.parse("1in")).toBe(25.4)
  expect(distance.parse("10mil")).toBe(0.254)
})

test("unit schemas emit Zod issues without throwing inside unions", () => {
  const dcSweepQuantity = voltage.or(current)
  expect(dcSweepQuantity.parse("3.3V")).toBe(3.3)
  expect(dcSweepQuantity.parse("1mA")).toBe(0.001)
  expect(dcSweepQuantity.safeParse("10kΩ").success).toBe(false)

  const pcbCoordinate = z
    .string()
    .regex(/^calc\(.*\)$/)
    .or(distance)
  expect(pcbCoordinate.parse("calc(10mm + 5mm)")).toBe("calc(10mm + 5mm)")
  expect(pcbCoordinate.parse("2.54cm")).toBe(25.4)
  expect(pcbCoordinate.safeParse("10kk").success).toBe(false)

  const autoLength = length.or(z.literal("auto"))
  expect(autoLength.parse("auto")).toBe("auto")
})

test("allowlist accepts R/r, SPICE meg, and RKM forms when paired with an RKM-capable parser", () => {
  const rkmAwareParser = (raw: string, unitOfValue?: BaseTscircuitUnit) => {
    const trimmed = raw.trim()
    const megOnly = trimmed.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))meg$/i)
    if (megOnly) {
      return {
        parsedUnit: null,
        unitOfValue: unitOfValue ?? null,
        value: Number(megOnly[1]) * 1e6,
      }
    }
    const megWithUnit = trimmed.match(
      /^([+-]?(?:\d+(?:\.\d*)?|\.\d+))(meg(?:Ω|ohm|R|r|F|H|Hz|V|A))$/i,
    )
    if (megWithUnit) {
      const suffix = megWithUnit[2]!.slice(3)
      const baseMap: Record<string, BaseTscircuitUnit> = {
        Ω: "Ω",
        ohm: "Ω",
        OHM: "Ω",
        Ohm: "Ω",
        R: "Ω",
        r: "Ω",
        F: "F",
        H: "H",
        Hz: "Hz",
        V: "V",
        A: "A",
      }
      const resolvedBase = baseMap[suffix]
      if (resolvedBase) {
        return {
          parsedUnit: megWithUnit[2]!,
          unitOfValue: resolvedBase,
          value: Number(megWithUnit[1]) * 1e6,
        }
      }
    }
    const rSuffix = trimmed.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*([Rr])$/)
    if (rSuffix) {
      return {
        parsedUnit: rSuffix[2]!,
        unitOfValue: "Ω" as const,
        value: Number(rSuffix[1]),
      }
    }
    const rkmUnity = trimmed.match(/^([+-]?\d*)([RrVv])(\d+)$/)
    if (rkmUnity) {
      const intPart = rkmUnity[1] === "" ? "0" : rkmUnity[1]!
      const base =
        rkmUnity[2]!.toUpperCase() === "R" ? ("Ω" as const) : ("V" as const)
      return {
        parsedUnit: base,
        unitOfValue: base,
        value: Number(`${intPart}.${rkmUnity[3]}`),
      }
    }
    const rkmPrefixed = trimmed.match(/^([+-]?\d*)([kKMmµunpf])(\d+)\s*(Ω)?$/)
    if (rkmPrefixed) {
      const intPart = rkmPrefixed[1] === "" ? "0" : rkmPrefixed[1]!
      return parseAndConvertSiUnit(
        `${intPart}.${rkmPrefixed[3]}${rkmPrefixed[2]}${rkmPrefixed[4] ?? ""}`,
        unitOfValue,
      )
    }
    return parseAndConvertSiUnit(raw, unitOfValue)
  }

  const rkmResistance = createSiUnitSchema({
    expectedUnit: "Ω",
    barePrefixUnit: "Ω",
    unitLabel: "resistance",
    unitParser: rkmAwareParser,
  })
  const rkmFrequency = createSiUnitSchema({
    expectedUnit: "Hz",
    barePrefixUnit: "Hz",
    unitLabel: "frequency",
    unitParser: rkmAwareParser,
  })
  const rkmVoltage = createSiUnitSchema({
    expectedUnit: "V",
    barePrefixUnit: "V",
    unitLabel: "voltage",
    unitParser: rkmAwareParser,
  })

  expect(rkmResistance.parse("100R")).toBe(100)
  expect(rkmResistance.parse("0R")).toBe(0)
  expect(rkmResistance.parse("100r")).toBe(100)
  expect(rkmResistance.parse("R47")).toBe(0.47)
  expect(rkmResistance.parse("1R5")).toBe(1.5)
  expect(rkmResistance.parse("4R7")).toBe(4.7)
  expect(rkmResistance.parse("4k7")).toBe(4700)
  expect(rkmResistance.parse("4k7Ω")).toBe(4700)
  expect(rkmResistance.parse("4k7 Ω")).toBe(4700)
  expect(rkmResistance.parse("1meg")).toBe(1_000_000)
  expect(rkmResistance.parse("2.2Meg")).toBe(2_200_000)
  expect(rkmResistance.parse("1megΩ")).toBe(1_000_000)
  expect(rkmResistance.parse("1MEGOHM")).toBe(1_000_000)
  expect(rkmResistance.parse("1megR")).toBe(1_000_000)
  expect(rkmFrequency.parse("1megHz")).toBe(1_000_000)
  expect(rkmVoltage.parse("1megV")).toBe(1_000_000)
  expect(rkmVoltage.parse("3V3")).toBe(3.3)

  expect(rkmResistance.safeParse("10kkΩ").success).toBe(false)
  expect(rkmResistance.safeParse("10kk").success).toBe(false)
  expect(rkmResistance.safeParse("1megkΩ").success).toBe(false)
  expect(rkmResistance.safeParse("1,5kΩ").success).toBe(false)
})
