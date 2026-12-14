import { expect, test } from "bun:test"
import {
  any_circuit_element,
  type SimulationComponentModelReferenceInput,
} from "../src"

const common = {
  type: "simulation_component_model_reference",
  source_component_id: "source_component_1",
} as const

const modelAsset = (file: string) => ({
  project_relative_path: `models/${file}`,
  url: `https://example.org/models/${file}`,
  mimetype: "application/octet-stream",
})

const network = {
  ...common,
  format: "touchstone",
  model_asset: modelAsset("filter.s2p"),
  manufacturer: "Example",
  manufacturer_part_number: "EX-2",
  source_url: "https://example.org/filter",
  revision: "B",
  sha256: "ab".repeat(32),
  ports: [
    { source_port_id: "out", reference_source_port_id: "gnd" },
    { source_port_id: "in", reference_source_port_id: "gnd" },
  ],
} satisfies SimulationComponentModelReferenceInput

test("preserves external model identity, selectors and file port order", () => {
  const models: SimulationComponentModelReferenceInput[] = [
    network,
    {
      ...common,
      format: "touchstone",
      model_asset: { ...modelAsset("unknown.ts"), url: "./models/unknown.ts" },
    },
    {
      ...common,
      format: "spice",
      model_asset: modelAsset("amp.lib"),
      subcircuit_name: "AMP",
    },
    {
      ...common,
      format: "ibis",
      model_asset: modelAsset("io.ibs"),
      ibis_component_name: "IO",
    },
  ]
  for (const model of models) {
    const parsed = any_circuit_element.parse(model)
    expect(parsed).toEqual({
      ...model,
      simulation_component_model_reference_id: expect.stringMatching(
        /^simulation_component_model_reference_/,
      ),
    })
  }
})

test("rejects invalid references and inline model data", () => {
  for (const change of [
    { format: "unknown" },
    { format: "zip" },
    {
      model_asset: {
        ...network.model_asset,
        project_relative_path: "filter.zip",
      },
    },
    {
      model_asset: {
        ...network.model_asset,
        url: "https://example.org/filter.ZIP?v=1",
      },
    },
    { model_asset: { ...network.model_asset, mimetype: "application/zip" } },
    {
      model_asset: {
        ...network.model_asset,
        mimetype: "application/x-zip-compressed",
      },
    },
    { source_component_id: " " },
    { model_asset: undefined },
    { model_asset: { ...network.model_asset, url: "data:text/plain,inline" } },
    { source_url: "invalid" },
    { sha256: "x".repeat(64) },
    { ports: [] },
    { ports: [{ source_port_id: "" }] },
    { ports: [{ source_port_id: "in", reference_source_port_id: "in" }] },
  ]) {
    expect(
      any_circuit_element.safeParse({ ...network, ...change }).success,
    ).toBe(false)
  }
})
