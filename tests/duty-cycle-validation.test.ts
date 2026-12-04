import { expect, test } from "bun:test"
import { simulation_current_source } from "../src/simulation/simulation_current_source"
import { simulation_voltage_source } from "../src/simulation/simulation_voltage_source"
import { source_simple_voltage_source } from "../src/source/source_simple_voltage_source"

const validDutyCycleCases: Array<{
  input: number | string
  expected: number
}> = [
  { input: 0, expected: 0 },
  { input: 0.25, expected: 0.25 },
  { input: 1, expected: 1 },
  { input: "50%", expected: 0.5 },
  { input: " 50% ", expected: 0.5 },
  { input: "50 %", expected: 0.5 },
  { input: "0%", expected: 0 },
  { input: "100%", expected: 1 },
  { input: "12.5%", expected: 0.125 },
  { input: " 0.25 ", expected: 0.25 },
  { input: ".5", expected: 0.5 },
  { input: "5e-1", expected: 0.5 },
  { input: "+50%", expected: 0.5 },
]

const invalidDutyCycleCases: Array<number | string> = [
  "0.5ms",
  "0.5V",
  "0.5abc",
  "50abc%",
  "50%%",
  "",
  "   ",
  "%",
  "0x0",
  -0.1,
  1.5,
  "-10%",
  "101%",
  "50",
  Number.NaN,
  Number.POSITIVE_INFINITY,
  Number.NEGATIVE_INFINITY,
  "NaN",
  "Infinity",
]

test("simulation_voltage_source and simulation_current_source normalize valid duty_cycle strings and reject trailing garbage or non-finite values", () => {
  for (const { input, expected } of validDutyCycleCases) {
    const voltageParsed = simulation_voltage_source.parse({
      type: "simulation_voltage_source",
      is_dc_source: false,
      voltage: 5,
      frequency: 1000,
      wave_shape: "square",
      duty_cycle: input,
    })
    if (voltageParsed.is_dc_source) {
      throw new Error("Expected AC voltage source")
    }
    expect(voltageParsed.duty_cycle).toBe(expected)

    const currentParsed = simulation_current_source.parse({
      type: "simulation_current_source",
      is_dc_source: false,
      current: 0.1,
      frequency: 1000,
      wave_shape: "square",
      duty_cycle: input,
    })
    if (currentParsed.is_dc_source) {
      throw new Error("Expected AC current source")
    }
    expect(currentParsed.duty_cycle).toBe(expected)
  }

  for (const invalid of invalidDutyCycleCases) {
    expect(() =>
      simulation_voltage_source.parse({
        type: "simulation_voltage_source",
        is_dc_source: false,
        voltage: 5,
        frequency: 1000,
        wave_shape: "square",
        duty_cycle: invalid,
      }),
    ).toThrow()

    expect(() =>
      simulation_current_source.parse({
        type: "simulation_current_source",
        is_dc_source: false,
        current: 0.1,
        frequency: 1000,
        wave_shape: "square",
        duty_cycle: invalid,
      }),
    ).toThrow()
  }
})

test("source_simple_voltage_source enforces finite 0..1 duty_cycle bounds", () => {
  for (const valid of [0, 0.5, 1]) {
    const parsed = source_simple_voltage_source.parse({
      type: "source_component",
      ftype: "simple_voltage_source",
      source_component_id: "source_id",
      name: "V1",
      voltage: 5,
      duty_cycle: valid,
    })
    expect(parsed.duty_cycle).toBe(valid)
  }

  for (const invalid of [
    -0.1,
    1.2,
    50,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ]) {
    expect(() =>
      source_simple_voltage_source.parse({
        type: "source_component",
        ftype: "simple_voltage_source",
        source_component_id: "source_id",
        name: "V1",
        voltage: 5,
        duty_cycle: invalid,
      }),
    ).toThrow()
  }
})
