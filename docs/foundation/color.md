# Color

**Status:** Accepted baseline 1.0. The table defines design values; semantic-token resolution and automatic appearance switching are not implemented in the prototype.

## Baseline 1.0 palette

Keep the existing light primary/surface/text/muted values. Use the paired dark values below, rather than inverting colors. These are opaque sRGB reference values. The role names describe the accepted semantic contract; they are not new exports from `src/tokens.js`.

| Role | Light | Dark | Intended pairing |
| --- | --- | --- | --- |
| `color.surface.canvas` | `#f7f9f6` | `#101512` | Page background. |
| `color.surface.raised` | `#ffffff` | `#18211b` | Cards and form surfaces. |
| `color.text.primary` | `#202a24` | `#e5ece7` | Text on either baseline surface. |
| `color.text.muted` | `#68746b` | `#a8b7ac` | Supporting text on either baseline surface. |
| `color.action.primary.background` | `#596e53` | `#a4bf9b` | Primary action fill. |
| `color.action.primary.foreground` | `#ffffff` | `#14200f` | Text/icons on the primary action fill. |
| `color.border.control` | `#758078` | `#6e8174` | Meaningful control boundary against baseline surfaces. |
| `color.focus.ring` | `#005fcc` | `#8ab4f8` | Visible outline against baseline surfaces. |

Opaque normal-text contrast, calculated with WCAG relative luminance: light text/muted on raised surface is approximately **14.81:1 / 4.88:1**, dark is **13.74:1 / 7.89:1**, and action foreground/background is **5.56:1** light and **8.45:1** dark. Light muted text on canvas is approximately **4.61:1**. The baseline text pairs exceed 4.5:1 and control/focus colors exceed 3:1 against both listed surfaces. These calculations cover only those pairs, not hover states, transparency, imagery, complete controls, or conformance. See [WCAG contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

The legacy flat `accent`, `surface`, `text`, and `muted` values map to the light primary fill, raised surface, primary text, and muted text. Preserve existing saved/custom values; a new baseline must not silently recolor an established product. Status, data-visualization, inverse, and additional interaction palettes are contract-specific extensions: supply and validate every required role before publishing those capabilities. Do not infer success/error solely from the primary brand color.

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
