# Color

## Model

Define color in three layers:

- **Palette:** neutral and chromatic ramps, including brand, success, warning, danger, and information families.
- **Semantic roles:** text, icon, border, surface, action, focus, and status roles.
- **Component roles:** component-specific fills, outlines, and states only when semantic roles are not sufficient.

Define light and dark values for semantic roles. Do not mechanically invert a palette; dark themes need deliberate surface, text, and status mapping. Consider a perceptually uniform authoring space such as OKLCH, then verify generated values in supported output formats.

## Required role groups

- Text: primary, secondary, muted, inverse, link, disabled
- Surface: canvas, subtle, raised, overlay, inverse
- Border: subtle, default, strong, focus
- Action: primary, secondary, destructive, quiet, selected
- Status: success, warning, danger, info, each with foreground, background, border, and icon roles
- Data visualization: categorical and sequential palettes with contrast and color-vision checks

## Rules

- Meet WCAG 2.2 AA text contrast: generally 4.5:1 for normal text and 3:1 for large text. Non-text controls and meaningful graphics need adequate contrast under applicable criteria.
- Never use color alone to communicate status, selection, or errors. Pair with text, shape, icon, or pattern.
- Validate text and controls against every surface and theme where they appear.
- Preserve visible focus and disabled-state legibility; disabled does not mean unreadable.
- Test gradients and translucent surfaces against the full range of possible backgrounds.

## Examples from references

shadcn/ui uses semantic foreground/background pairs such as `primary` and `primary-foreground`, and overrides the same semantic roles for dark mode. Material separates reference, system, and component tokens. Ant Design derives map tokens from seed values and supports component-level overrides. These are useful patterns; this project should preserve role semantics independently of their APIs.
