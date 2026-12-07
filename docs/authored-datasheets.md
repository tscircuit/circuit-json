# Authored datasheets

A `datasheet_document` owns a tree of `datasheet_block` elements. Consumers select a document by ID and sort siblings by `order`. A block without a parent belongs directly to the document. Parent IDs, inline references, and contents entries refer to blocks of that document. Producers must use unique block IDs, distinct sibling orders, and an acyclic tree.

```json
[
  {
    "type": "datasheet_document",
    "datasheet_document_id": "ds_timer",
    "part": "NE555",
    "title": "Precision timer",
    "revision": "A",
    "date": "2026-12-06",
    "paper_size": "letter",
    "section_numbering": "decimal"
  },
  {
    "type": "datasheet_block",
    "datasheet_document_id": "ds_timer",
    "datasheet_block_id": "description",
    "order": 0,
    "number": "1",
    "content": { "kind": "section", "title": "Description", "level": 1, "start": "flow" }
  },
  {
    "type": "datasheet_block",
    "datasheet_document_id": "ds_timer",
    "datasheet_block_id": "description_text",
    "parent_datasheet_block_id": "description",
    "order": 0,
    "content": { "kind": "paragraph", "tone": "body", "runs": [{ "kind": "plain", "text": "The reset input is active low." }] }
  }
]
```

The content discriminator covers pages, regions, columns, groups, headings, rich text, references, tables, equations, images, schematics, plots, and pinouts. Coordinates for page regions and row heights use print points (1/72 inch) measured from the top left. Schematic viewports use schematic coordinates. Each schematic figure owns its own native source and schematic elements with figure-local IDs. Plot axes carry resolved domains and ticks. Numbering, contents entries, and internal references are resolved before rendering.

`source_datasheet` independently associates a manufacturer datasheet with an electronic part.

When parsing new records, the document and block validators generate prefixed IDs for omitted primary keys. Supply explicit IDs for records that other blocks reference. A schematic figure uses the same source and schematic validators as top-level records, including unit conversion and ID defaults.
