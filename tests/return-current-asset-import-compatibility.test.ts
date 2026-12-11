import { expect, test } from "bun:test"
import {
  asset,
  simulation_return_current_field_asset,
  simulation_return_current_image_asset,
} from "../src"

test("legacy return-current schema imports retain the shared Asset contract", () => {
  const hostedAsset = {
    project_relative_path: "fields/preview.svg",
    url: "https://example.com/fields/preview.svg",
    mimetype: "image/svg+xml",
  }
  const expected = asset.parse(hostedAsset)
  expect(simulation_return_current_field_asset.parse(hostedAsset)).toEqual(
    expected,
  )
  expect(simulation_return_current_image_asset.parse(hostedAsset)).toEqual(
    expected,
  )
})
