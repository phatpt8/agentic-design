# Display & content

**Purpose:** Present information, documentation, layout, and status in meaningful source order. Choose native elements based on the content and avoid conveying meaning only through color or animation.

## Design requirements

- Select native headings, lists, and tables from the content's meaning; retain source order and readable text at narrow widths and enlarged sizes.
- Use theme roles and test contrast, boundaries, and focus against the actual surface. A visual group does not automatically create a landmark or interaction.
- Distinguish static feedback from updates that need announcements. Provide clear status and recovery without relying on color, icons, or motion alone.
- Prefer static HTML and CSS where possible; any supporting utility must document its target, lifecycle, fallback, and actual performance scope.

## Components

- [Background](../content/background.md) — a theme-aware decorative surface.
- [Card](../content/card.md) — a composable surface for related content.
- [Canvas](../content/canvas.md) — a named drawing surface with caller-provided alternatives.
- [Video](../content/video.md) — a native video player with caller-provided sources and captions.
- [Figure](../content/figure.md) — self-contained content and an optional caption.
- [Image](../content/image.md) — a native image with an explicit text alternative.
- [Heading](../content/heading.md) — a semantic heading with independent typography.
- [Section](../content/section.md) — a native disclosure with a visible summary.
- [Text](../content/text.md), [Badge](../content/badge.md), [Avatar](../content/avatar.md), [Icon](../content/icon.md), and [Divider](../content/divider.md)
- [List](../collections/list.md), [List Item](../collections/list-item.md), [Table](../collections/table.md), and the [optional virtualized list](../collections/virtual-list.md)
- [Box, Container, Grid, and Stack](../layout/README.md)
- [Alert](../feedback/alert.md), [Spinner](../feedback/spinner.md), [Progress](../feedback/progress.md), and [Skeleton](../feedback/skeleton.md)
- [Anatomy](../docs/anatomy.md), [Code Block](../docs/code-block.md), [Kbd](../docs/kbd.md), [Keyboard Table](../docs/keyboard-table.md), [Prose](../docs/prose.md), [Sandbox](../docs/sandbox.md), and [Type Table](../docs/type-table.md)

See the [semantic HTML foundation](../../foundation/semantic-html.md), the individual API contracts, and the [component overview](../README.md).
