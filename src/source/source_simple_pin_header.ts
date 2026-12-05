import {
  source_component_base,
  type SourceComponentBase,
} from "src/source/base/source_component_base"
import { z } from "zod"
import { expectTypesMatch } from "src/utils/expect-types-match"

export const source_simple_pin_header = source_component_base.extend({
  ftype: z.literal("simple_pin_header"),
  pin_count: z.number(),
  gender: z.enum(["male", "female"]).optional().default("male"),
  is_right_angle: z.boolean().optional(),
})

export type SourceSimplePinHeaderInput = z.input<
  typeof source_simple_pin_header
>
type InferredSourceSimplePinHeader = z.infer<typeof source_simple_pin_header>

export interface SourceSimplePinHeader extends SourceComponentBase {
  ftype: "simple_pin_header"
  pin_count: number
  gender: "male" | "female"
  is_right_angle?: boolean
}

expectTypesMatch<SourceSimplePinHeader, InferredSourceSimplePinHeader>(true)
