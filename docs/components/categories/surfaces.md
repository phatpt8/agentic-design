# Surfaces

**Purpose:** Visually group or separate related content without implying an interaction.

## Design requirements

- Select semantic elements according to content and context. A visual surface is not automatically a landmark, a button, or a keyboard stop.
- Use theme roles for background, boundary, radius and elevation with documented fallbacks. Check text, control and focus contrast on the actual surface.
- Keep content in logical source order and allow it to reflow and grow. Prefer CSS without client-side state or runtime dependencies.

## Component documents

None yet. [Box](../layout/box.md) is a layout primitive with an optional surface role, not a separate surface component.

See the [shared category direction](README.md#shared-direction) and [depth foundation](../../foundation/depth-and-gradients.md).
