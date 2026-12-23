import { expect, test } from "bun:test"
import {
  capacitance,
  current,
  frequency,
  inductance,
  parseAndConvertSiUnit,
  resistance,
  voltage,
} from "src/units"

test("parses IEC 60062 RKM notation across passive and electrical units", () => {
  expect(resistance.parse("4k7")).toBe(4700)
  expect(resistance.parse("4K7")).toBe(4700)
  expect(resistance.parse("4k7Ω")).toBe(4700)
  expect(resistance.parse("1R5")).toBe(1.5)
  expect(resistance.parse("R47")).toBe(0.47)
  expect(resistance.parse("0R22")).toBe(0.22)
  expect(resistance.parse("100R")).toBe(100)
  expect(resistance.parse("2M2")).toBe(2_200_000)

  expect(capacitance.parse("2u2")).toBe(0.0000022)
  expect(capacitance.parse("2µ2")).toBe(0.0000022)
  expect(capacitance.parse("4n7")).toBe(4.7e-9)
  expect(capacitance.parse("4p7")).toBe(4.7e-12)
  expect(capacitance.parse("2u2F")).toBe(0.0000022)

  expect(inductance.parse("4u7")).toBeCloseTo(4.7e-6, 12)
  expect(inductance.parse("1H5")).toBe(1.5)
  expect(voltage.parse("3V3")).toBe(3.3)
  expect(current.parse("1A5")).toBe(1.5)

  expect(parseAndConvertSiUnit("4k7", "Ω").value).toBe(4700)
  expect(parseAndConvertSiUnit("2u2", "F").value).toBeCloseTo(2.2e-6, 12)
  expect(parseAndConvertSiUnit("1R5", "Ω").value).toBe(1.5)
})

test("parses SPICE meg prefix as mega (1e6) rather than 1", () => {
  expect(resistance.parse("1meg")).toBe(1_000_000)
  expect(resistance.parse("2.2MEG")).toBe(2_200_000)
  expect(resistance.parse("4.7megohm")).toBe(4_700_000)
  expect(frequency.parse("10megHz")).toBe(10_000_000)
  expect(parseAndConvertSiUnit("1meg", "Ω").value).toBe(1_000_000)
})

test("rejects unparseable, trailing-garbage, non-finite, and mismatched unit values", () => {
  for (const invalid of [
    "abc",
    "",
    "   ",
    "4k7k",
    "10..2k",
    "NaN",
    "5V",
    "10mm",
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ]) {
    expect(resistance.safeParse(invalid).success).toBe(false)
  }

  expect(capacitance.safeParse("10kΩ").success).toBe(false)
  expect(voltage.safeParse("4.7uF").success).toBe(false)
})

test("lowercase f in RKM is the femto prefix; only uppercase F is a farad radix", () => {
  expect(capacitance.parse("4f7")).toBeCloseTo(4.7e-15, 27)
  expect(capacitance.parse("2f2")).toBeCloseTo(2.2e-15, 27)
  expect(capacitance.parse("2F2")).toBeCloseTo(2.2, 12)
})
