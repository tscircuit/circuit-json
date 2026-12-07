# Authored datasheets

A `datasheet_document` holds the part, title, revision, publication date, paper size, and section numbering. Optional branding uses `logo_src`, `logo_alt`, and `logo_href`. Optional publication references use `source_code`, `source_edition`, and `source_url`.

Every block is a top-level Circuit JSON record. Its `type` determines its fields and the name of its primary key. `datasheet_document_id` selects the document. `parent_datasheet_block_id` identifies the immediate parent. `order` sorts siblings within that parent independently of array order.

```json
[
  {"type":"datasheet_document","datasheet_document_id":"timer","part":"NE555","title":"Precision timer","revision":"A","date":"2026-12-07","paper_size":"letter","section_numbering":"decimal"},
  {"type":"datasheet_block_section","datasheet_block_section_id":"ratings","datasheet_document_id":"timer","order":0,"title":"Ratings","start":"flow","level":1,"number":"1"},
  {"type":"datasheet_block_table","datasheet_block_table_id":"limits","datasheet_document_id":"timer","parent_datasheet_block_id":"ratings","order":0,"columns":["Symbol","Maximum"]},
  {"type":"datasheet_block_table_row","datasheet_block_table_row_id":"supply","datasheet_document_id":"timer","parent_datasheet_block_id":"limits","order":0,"cells":["VCC","16 V"]}
]
```

| Parent block | Ordered child records |
| --- | --- |
| Page, region, group, columns, section, header | Layout or content blocks |
| Paragraph | Text runs with a format, text, and a destination for links or references |
| Contents | Entries targeting section IDs |
| Table | Rows of cell values and column groups with header spans. A row can start a titled group. |
| List, links | List items or links |
| Plot | Named series with paired `x_values` and `y_values` arrays |
| Pinout | Pins with a number, name, electrical type, and description |
| Schematic | One `datasheet_block_schematic_element` per native source or schematic record |

Schematic elements retain their native schema and local IDs inside the figure. This lets two figures both contain R1 without adding either resistor to a board's bill of materials. A pin, table row or plot series can be read or updated by its own ID.
