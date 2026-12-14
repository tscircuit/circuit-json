import { expect, test } from "bun:test"
import { pcb_stackup_layer } from "src"

test("stackup validates each dielectric characteristic independently", () => {
  const row = { frequency_hz: 1e9, loss_tangent: 0 }
  for (const layer_type of ["soldermask", "dielectric"] as const) {
    for (const rows of [[], [row, row], [{ frequency_hz: 1e9 }]]) {
      const input = {
        layer_type,
        thickness: 0.1,
        dielectric_characteristics: rows,
      }
      expect(pcb_stackup_layer.parse(input)).toEqual(input)
    }
    for (const rows of [
      [{}],
      [{ ...row, frequency_hz: 0 }],
      [{ ...row, frequency_hz: Infinity }],
      [{ ...row, relative_permittivity: 0 }],
      [{ ...row, loss_tangent: -1 }],
    ]) {
      expect(
        pcb_stackup_layer.safeParse({
          layer_type,
          thickness: 0.1,
          dielectric_characteristics: rows,
        }).success,
      ).toBe(false)
    }
  }
})
