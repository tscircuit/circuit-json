import { expect, test } from "bun:test"
import { z } from "zod"
import {
  capacitance,
  current,
  distance,
  duration_ms,
  frequency,
  inductance,
  length,
  resistance,
  voltage,
} from "../src/units"

test("unit schemas reject stacked SI prefixes and leftover characters from core#6084", () => {
  expect(resistance.parse("10kΩ")).toBe(10_000)
  expect(capacitance.parse("100nF")).toBe(1e-7)
  expect(frequency.parse("16MHz")).toBe(16_000_000)

  for (const invalidResistance of [
    "10kk",
    "10k-",
    "10kΩΩ",
    "10kkΩ",
    "1kMΩ",
    "10k 1%",
    "10pF",
    "5V",
    "10mm",
    "",
    "   ",
    "abc",
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ]) {
    const result = resistance.safeParse(invalidResistance)
    expect(result.success).toBe(false)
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
  expect(voltage.safeParse("10mA").success).toBe(false)
  expect(current.safeParse("1mmA").success).toBe(false)
  expect(current.safeParse("5V").success).toBe(false)
  expect(duration_ms.safeParse("1mms").success).toBe(false)
  expect(length.safeParse("1kmm").success).toBe(false)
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
})
