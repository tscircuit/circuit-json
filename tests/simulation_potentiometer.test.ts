import { expect, test } from "bun:test"
import { any_circuit_element, simulation_potentiometer } from "../src"

const setting = {
  type: "simulation_potentiometer",
  source_component_id: "source_component_p1",
} as const

test("the circuit parser preserves both endpoints and the midpoint", () => {
  for (const wiper_position of [0, 0.5, 1]) {
    const input = { ...setting, wiper_position }
    const parsed = any_circuit_element.parse(input)
    expect(parsed).toMatchObject(input)
    expect(parsed).toHaveProperty(
      "simulation_potentiometer_id",
      expect.any(String),
    )
  }
})

test("a setting requires a target component and a position between 0 and 1", () => {
  for (const input of [
    setting,
    { ...setting, wiper_position: -0.01 },
    { ...setting, wiper_position: 1.01 },
    { type: setting.type, wiper_position: 0.5 },
  ]) {
    expect(simulation_potentiometer.safeParse(input).success).toBe(false)
  }
})
