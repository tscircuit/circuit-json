import { expect, test } from "bun:test"
import { any_circuit_element, simulation_potentiometer } from "../src"

const setting = {
  type: "simulation_potentiometer",
  source_component_id: "source_component_p1",
} as const

test("the circuit parser preserves wiper resistance in ohms", () => {
  for (const wiper_resistance of [0, 25_000, 100_000]) {
    const input = { ...setting, wiper_resistance }
    const parsed = any_circuit_element.parse(input)
    expect(parsed).toMatchObject(input)
    expect(parsed).toHaveProperty(
      "simulation_potentiometer_id",
      expect.any(String),
    )
  }
})

test("a setting requires a target component and a finite, nonnegative resistance", () => {
  for (const input of [
    setting,
    { ...setting, wiper_resistance: -0.01 },
    { ...setting, wiper_resistance: Infinity },
    { type: setting.type, wiper_resistance: 25_000 },
  ]) {
    expect(simulation_potentiometer.safeParse(input).success).toBe(false)
  }
})
