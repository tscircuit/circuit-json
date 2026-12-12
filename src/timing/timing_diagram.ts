import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { duration_ms } from "../units"
import { expectTypesMatch } from "../utils/expect-types-match"

const label = z.string().trim().min(1)
const time = duration_ms.pipe(z.number().finite().nonnegative())
const point = z.object({ time_ms: time })
const pointsOf = <T extends z.ZodTypeAny>(value: T) =>
  z.array(point.extend({ value })).min(1)

const signal = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("digital"),
    name: label,
    points: pointsOf(z.union([z.literal(0), z.literal(1), z.enum(["x", "z"])])),
  }),
  z.object({
    kind: z.literal("bus"),
    name: label,
    points: pointsOf(label),
  }),
  z.object({
    kind: z.literal("analog"),
    name: label,
    unit: label.optional(),
    value_range: z.tuple([z.number().finite(), z.number().finite()]).optional(),
    points: pointsOf(z.number().finite()),
  }),
])

export type TimingDiagramSignal = z.infer<typeof signal>

/** Authored waveforms on a common time axis. Signal order is top to bottom. */
export interface TimingDiagram {
  type: "timing_diagram"
  timing_diagram_id: string
  title?: string
  /** Total width of the timeline in milliseconds, starting at zero. */
  duration_ms: number
  signals: TimingDiagramSignal[]
  /** Labeled spans on the same axis, such as setup time or settling time. */
  intervals?: { label: string; start_ms: number; end_ms: number }[]
}

export const timing_diagram = z
  .object({
    type: z.literal("timing_diagram"),
    timing_diagram_id:
      getZodPrefixedIdWithDefault("timing_diagram").pipe(label),
    title: label.optional(),
    duration_ms: duration_ms.pipe(z.number().finite().positive()),
    signals: z.array(signal).min(1),
    intervals: z
      .array(z.object({ label, start_ms: time, end_ms: time }))
      .optional(),
  })
  .superRefine((diagram, ctx) => {
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message })
    const names = new Set<string>()
    diagram.signals.forEach((signal, i) => {
      const path = ["signals", i]
      if (names.has(signal.name))
        issue([...path, "name"], "Signal names must be unique")
      names.add(signal.name)
      if (signal.points[0]?.time_ms !== 0)
        issue(
          [...path, "points", 0, "time_ms"],
          "Start each signal at time zero",
        )
      let previous = -1
      for (const [p, point] of signal.points.entries()) {
        if (point.time_ms <= previous || point.time_ms > diagram.duration_ms)
          issue(
            [...path, "points", p, "time_ms"],
            "Times must increase within the diagram duration",
          )
        previous = point.time_ms
      }
      if (signal.kind === "analog" && signal.value_range) {
        const [min, max] = signal.value_range
        if (
          min >= max ||
          signal.points.some(({ value }) => value < min || value > max)
        )
          issue(
            [...path, "value_range"],
            "An explicit range must increase and contain every sample",
          )
      }
    })
    diagram.intervals?.forEach(({ start_ms, end_ms }, i) => {
      if (end_ms <= start_ms || end_ms > diagram.duration_ms)
        issue(
          ["intervals", i, "end_ms"],
          "End after the start and within the diagram duration",
        )
    })
  })

export type TimingDiagramInput = z.input<typeof timing_diagram>
expectTypesMatch<TimingDiagram, z.infer<typeof timing_diagram>>(true)
