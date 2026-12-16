import { expect, test } from "bun:test"
import { source_simple_potentiometer } from "../src/source/source_simple_potentiometer"

test("source_simple_potentiometer parses pin_variant, sim_wiper_position, and taper", () => {
  const parsed = source_simple_potentiometer.parse({
    type: "source_component",
    source_component_id: "pot_1",
    name: "RV1",
    ftype: "simple_potentiometer",
    max_resistance: "10k",
    pin_variant: "three_pin",
    sim_wiper_position: 0.25,
    taper: "log",
  })

  expect(parsed.max_resistance).toBe(10000)
  expect(parsed.pin_variant).toBe("three_pin")
  expect(parsed.sim_wiper_position).toBe(0.25)
  expect(parsed.taper).toBe("log")

  const defaultParsed = source_simple_potentiometer.parse({
    type: "source_component",
    source_component_id: "pot_2",
    name: "RV2",
    ftype: "simple_potentiometer",
    max_resistance: 5000,
  })
  expect(defaultParsed.pin_variant).toBeUndefined()
  expect(defaultParsed.sim_wiper_position).toBeUndefined()
  expect(defaultParsed.taper).toBeUndefined()

  expect(() =>
    source_simple_potentiometer.parse({
      type: "source_component",
      source_component_id: "pot_bad_low",
      name: "RV3",
      ftype: "simple_potentiometer",
      max_resistance: 1000,
      sim_wiper_position: -0.1,
    }),
  ).toThrow()

  expect(() =>
    source_simple_potentiometer.parse({
      type: "source_component",
      source_component_id: "pot_bad_high",
      name: "RV4",
      ftype: "simple_potentiometer",
      max_resistance: 1000,
      sim_wiper_position: 1.1,
    }),
  ).toThrow()
})
