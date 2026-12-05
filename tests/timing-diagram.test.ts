import { expect, test } from "bun:test"
import powerUp from "../docs/timing-diagram-example.json"
import { any_circuit_element, timing_diagram } from "../src"
import type { TimingDiagramInput } from "../src"

const bus: TimingDiagramInput = {
  type: "timing_diagram",
  duration_ms: "200ns",
  signals: [
    {
      name: "CLK",
      kind: "digital",
      points: [
        { time_ms: 0, value: 0 },
        { time_ms: "50ns", value: 1 },
        { time_ms: "100ns", value: "x" },
        { time_ms: "150ns", value: "z" },
      ],
    },
    {
      name: "DATA",
      kind: "bus",
      points: [
        { time_ms: 0, value: "idle" },
        { time_ms: "50ns", value: "0xA5" },
      ],
    },
  ],
  intervals: [{ label: "hold", start_ms: "50ns", end_ms: "100ns" }],
}

test("the Circuit JSON union round-trips the complete power-up example", () => {
  expect<unknown>(
    powerUp.map((record) => any_circuit_element.parse(record)),
  ).toEqual(powerUp)
})

test("normalizes time inputs, preserving four-state logic, labels and intervals", () => {
  const diagram = timing_diagram.parse(bus)
  expect(diagram.timing_diagram_id).toStartWith("timing_diagram_")
  expect(diagram.duration_ms).toBeCloseTo(0.0002, 12)
  expect(diagram.signals[0]!.points.map((point) => point.value)).toEqual([
    0,
    1,
    "x",
    "z",
  ])
  expect(diagram.intervals![0]!.end_ms).toBeCloseTo(0.0001, 12)
  expect(any_circuit_element.parse(diagram)).toEqual(diagram)
})

test("rejects ambiguous or invalid timelines", () => {
  const digital = (times: (number | string)[]) => ({
    kind: "digital",
    name: "D",
    points: times.map((time_ms) => ({ time_ms, value: 1 })),
  })
  for (const patch of [
    { duration_ms: 0 },
    { duration_ms: Infinity },
    { duration_ms: "1V" },
    { signals: [] },
    { signals: [digital([])] },
    { signals: [digital([1])] },
    { signals: [digital([0, 0])] },
    { signals: [digital([0, 2, 1])] },
    { signals: [digital([0, 6])] },
    { signals: [digital([0, "-2ms"])] },
    { signals: [digital([0]), digital([0])] },
    {
      signals: [
        { kind: "digital", name: "D", points: [{ time_ms: 0, value: 2 }] },
      ],
    },
    {
      signals: [
        { kind: "bus", name: "D", points: [{ time_ms: 0, value: " " }] },
      ],
    },
    ...[
      [2, 1],
      [0, 0],
      [1, 2],
    ].map((value_range) => ({
      signals: [
        {
          kind: "analog",
          name: "A",
          value_range,
          points: [{ time_ms: 0, value: 0 }],
        },
      ],
    })),
    ...[
      [1, 1],
      [2, 1],
      [0, 6],
      [-1, 2],
    ].map(([start_ms, end_ms]) => ({
      intervals: [{ label: "delay", start_ms, end_ms }],
    })),
  ]) {
    expect(timing_diagram.safeParse({ ...powerUp[0], ...patch }).success).toBe(
      false,
    )
  }
})
