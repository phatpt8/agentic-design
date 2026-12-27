# Data display

**Purpose:** Present information and its relationships in a form people can understand and navigate.

## Design requirements

- Choose semantics from the content: headings for structure, lists for lists, and tables with appropriate headers for genuinely tabular data. Presentation must not create misleading roles or unnecessary focus stops.
- Keep source order meaningful, content readable at enlarged text and narrow widths, and information understandable without color alone. Provide text alternatives where relevant.
- Prefer static HTML and CSS when content does not require interaction. Use theme tokens and avoid unnecessary runtime work.

## Component documents

- [List](../collections/list.md) and [List Item](../collections/list-item.md) — native list composition.
- [Table](../collections/table.md) — native tabular data.
- [Avatar](../content/avatar.md) — a native image with an explicit alternative.
- [Icon](../content/icon.md) — a wrapper for consumer-provided SVG artwork.
- [Divider](../content/divider.md) — a native horizontal thematic break.
- [Badge](../content/badge.md) — a static inline label and initial unstyled React wrapper.
- [Text](../content/text.md) — native text semantics and an initial unstyled React wrapper.

See the [shared category direction](README.md#shared-direction) and [semantic HTML guide](../../foundation/semantic-html.md).
